import 'dotenv/config';
import app from './app.js';
import {Pool} from 'pg';

const PORT = process.env.PORT || 3000;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

const startServer = async () => {
    try{
    const client = await pool.connect();
        try{
            await client.query('SELECT 1');
            console.log('A connection was established with the database');
        }finally{
            client.release();
        }
        app.listen(PORT, () => {
            console.log(`The Server is running on http://localhost:${PORT}`)
        })

}catch(error){
    console.error(`An error occured during the connection process: ${error}`)
};
}

startServer()