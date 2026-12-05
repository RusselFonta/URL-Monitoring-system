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
            const errorMessage = err.message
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

    await Promise.allSettled(extraction) 

    }catch(err){
        console.error("An error occurred during the Monitoring process",err)
    }

}