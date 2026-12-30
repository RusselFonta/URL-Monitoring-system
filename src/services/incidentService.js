export const createIncident = async (client, monitorId, cause) => {
    const query = `INSERT INTO incidents (monitor_id, cause) VALUES ($1, $2) ON CONFLICT (monitor_id) WHERE resolved_at IS NULL DO NOTHING`
    const values = [monitorId, cause];

    const query_result = await client.query(query, values);
    return query_result;
}

export const resolveIncident = async (client, monitorId) => {
    const query = `UPDATE incidents SET resolved_at = NOW() WHERE monitor_id = $1 AND resolved_at IS NULL`;
    const values = [monitorId];
    await client.query(query, values)
}