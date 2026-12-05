const monitorEngine = async () => {
    try{
    const query = " SELECT * FROM monitors WHERE is_active = true"
    const query_result = await pool.query(query);

    const data = query_result.rows
    const extraction = data.map(async (monitor) => {

        try{

        const startTime = Date.now()
        const response = await fetch(monitor.url)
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
                latency_ms: null,
                error: errorMessage

            }
        }

    })

    const result = await Promise.allsettled(extraction)
    }catch(err){

    }

}