import createMonitorSchema from "../utils/monitorValidation.js"
import updateMonitorSchema from "../utils/updateMonitorValidation.js"
import pool from "../config/database.js"

const createMonitor = async (req, res) => {
    const result = createMonitorSchema.safeParse(req.body)

    if(!result.success){
        return res.status(400).json({
            message: "Invalid Input",
            errors: result.error.issues 
        });
    }

    const valid = result.data

        const query = `INSERT INTO monitors ( name, url, interval_seconds, expected_status) VALUES ($1, $2, $3, $4) RETURNING *`;
        const values = [valid.name, valid.url, valid.interval_seconds, valid.expected_status]

        try{
        const query_result = await pool.query(query,  values)

        const data = query_result.rows[0]
        return res.status(201).json({
            status: "success",
            message: " the required data was received successfully",
            data: {
                id: data.id,
                name: data.name,
                url: data.url,
                interval_seconds: data.interval_seconds,
                expected_status: data.expected_status,
                is_active: data.is_active,
            }
        })

    }catch(err){
        console.error("An error occured in the controller(create monitor error)" ,err)
        return res.status(500).json({
            success: false,
            message: " An internal error occured in the system",
        })
    }

}


const getMonitors = async (req, res) => {

    const query = `SELECT * FROM monitors ORDER BY created_at DESC`;

    try {
        const query_result = await pool.query(query)
        const data = query_result.rows

        return res.status(200).json({
            success: true,
            message: "Monitors retrieved successfully",
            data: data
        })

    }catch(err){
        console.error("Get monitors error:", err);
        return res.status(500).json({
            success: false,
            message: "An internal error occured in the system"
        })

    }
    
}


const updateMonitor = async (req, res) => {

    const {id} = req.params
    const MonitorID = Number(id)
    if(MonitorID <= 0 ||!Number.isInteger(MonitorID)){
        return res.status(400).json({
            success: false,
            message: "The id enter must be an integer and greater than zero"
        })
    }

    const result = updateMonitorSchema.safeParse(req.body);

    if(!result.success ){
        return res.status(400).json({
            success: false,
            message: "Invalide input"
        });
    }

    const valid = result.data
    const fields = Object.keys(valid)
    const setClause = fields.map((field, index) =>{
        return`${field} = $${index + 1}`
    }).join(", ")

    const values = [...Object.values(valid), MonitorID]

    const query = `UPDATE monitors SET ${setClause} WHERE id = $${values.length} RETURNING *`

    try {
        const query_result = await pool.query(query, values);
        const data = query_result.rows[0]

        if(query_result.rowCount === 0){
            return res.status(404).json({
                success: false,
                message: "404 Not Found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Monitor updated successfully",
            data: {
                id: data.id,
                name: data.name,
                url: data.url,
                interval_seconds: data.interval_seconds,
                expected_status: data.expected_status,
                is_active: data.is_active,
             }
        })
         
    }catch(err){
        console.error("An error occured during the updating process", err);
        return res.status(500).json({
            success: false,
            message: "An internal error occured in the system ",
        })
    }

}

const deleteMonitor = async (req, res) => {
    const {id} = req.params
    const MonitorID = Number(id);
    const query = "DELETE FROM monitors WHERE id = $1 RETURNING *";

    if(MonitorID <= 0 || !Number.isInteger(MonitorID)){
        return res.status(400).json({
            success: false,
            message:  "The id enter must be an integer and greater than zero"
        })
    }


    try {
        const query_result= await pool.query(query, [MonitorID])

        if(query_result.rows.length === 0){
            return res.status(404).json({
            status: "failed",
            message: "400 ID Of Monitory URL Not Found"
        })
    }

    return res.status(204).send()

}catch(err){
    console.error("An error occured during the deletion proces", err)
    return res.status(500).json({
        status: "failed",
        success: false,
        message: "An error occuredd during the deletion process"
    })
}
}

export { createMonitor, getMonitors, updateMonitor, deleteMonitor};