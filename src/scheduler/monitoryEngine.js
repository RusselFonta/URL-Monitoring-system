
import pool from "../config/database.js";
import {
    createIncident,
    resolveIncident
} from "../services/incidentService.js";

export const monitorEngine = async () => {
    try {
        const query = "SELECT * FROM monitors WHERE is_active = true";
        const query_result = await pool.query(query);

        const data = query_result.rows;

        const extraction = data.map(async (monitor) => {
            const controller = new AbortController();
            const startTime = Date.now();

            const timeout = setTimeout(() => {
                controller.abort();
            }, 5000);

            try {
                const response = await fetch(monitor.url, {
                    signal: controller.signal
                });

                const latency = Date.now() - startTime;
                const ok = response.status === monitor.expected_status;

                return {
                    monitor_id: monitor.id,
                    ok,
                    status_code: response.status,
                    latency_ms: latency,
                    error: ok
                        ? null
                        : `Expected status ${monitor.expected_status} but received ${response.status}`
                };

            } catch (err) {
                const errorMessage =
                    err.name === "AbortError"
                        ? "Request timed out"
                        : err.message;

                console.error(
                    "An error occurred during monitoring:",
                    err
                );

                return {
                    monitor_id: monitor.id,
                    ok: false,
                    status_code: null,
                    latency_ms: Date.now() - startTime,
                    error: errorMessage
                };

            } finally {
                clearTimeout(timeout);
            }
        });

        const result = await Promise.allSettled(extraction);

        const insertQuery = `
            INSERT INTO checks
            (monitor_id, ok, status_code, latency_ms, error)
            VALUES ($1, $2, $3, $4, $5)
        `;

        for (const items of result) {

            if (items.status !== "fulfilled") {
                console.log(
                    "Unexpected monitoring failure:",
                    items.reason
                );
                continue;
            }

            const record = items.value;

            const values = [
                record.monitor_id,
                record.ok,
                record.status_code,
                record.latency_ms,
                record.error
            ];

            let client;

            try {
                client = await pool.connect();

                await client.query("BEGIN");

                await client.query(insertQuery, values);

                if (record.ok) {
                    await resolveIncident(client, record.monitor_id);
                } else {
                    await createIncident(
                        client,
                        record.monitor_id,
                        record.error
                    );
                }

                await client.query("COMMIT");

            } catch (err) {

                if (client) {
                    try {
                        await client.query("ROLLBACK");
                    } catch (rollbackError) {
                        console.error(
                            "Rollback failed:",
                            rollbackError
                        );
                    }
                }

                console.error(
                    `Failed to process monitor ${record.monitor_id}:`,
                    err
                );

            } finally {
                client?.release();
            }
        }

    } catch (err) {
        console.error(
            "An error occurred during the monitoring process:",
            err
        );
    }
};
