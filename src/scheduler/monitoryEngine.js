import pool from "../config/database.js"

export const monitorEngine = async () => {
    try{
    const query = " SELECT * FROM monitors WHERE is_active = true"
    const query_result = await pool.query(query);

    const data = query_result.rows

    const extraction = data.map(async (monitor) => {
        
        const controller = new AbortController()
        const startTime = Date.now()

        const timeout = setTimeout(() => {
            controller.abort()
        }, 5000)


        try{
        const response = await fetch(monitor.url, {
            signal: controller.signal
        })
        const endTime = Date.now()
        const latency = endTime - startTime;
        const ok = response.status === monitor.expected_status;

        
        return {
            monitor_id: monitor.id,
            ok: ok,
            status_code: response.status,
            latency_ms: latency,
            error: ok ? null : `expected status ${monitor.expected_status} but recieved ${response.status}`
        }

        }catch(err){
            const errorMessage = err.name === "AbortError" ? "Request timed out" : err.message;
            console.error("An error occured during the Monitoring process", err)
            return {
                monitor_id: monitor.id,
                ok: false,
                status_code: null,
                latency_ms: Date.now() - startTime,
                error: errorMessage

            }
        }finally{
            clearTimeout(timeout)
        }

    })

   const result = await Promise.allSettled(extraction) 

    const insertQuery = "INSERT INTO checks (monitor_id, ok, status_code, latency_ms, error) VALUES ($1, $2, $3,$4, $5) "

    for (const items of result) {
        if(items.status === "fulfilled"){
            const record = items.value
            const values = [record.monitor_id, record.ok, record.status_code, record.latency_ms, record.error]

           await pool.query(insertQuery, values)

        }else{
            console.log("Unexpected monitoring failure:", items.reason)
        }
    }

    }catch(err){
        console.error("An error occurred during the Monitoring process",err)
    }

}