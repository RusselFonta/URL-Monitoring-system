import app from "./app.js";
import pool from './config/database.js'

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    const client = await pool.connect();
    try {
      await client.query("SELECT 1");
      console.log("A connection was established with the database");
    } finally {
      client.release();
    }
    app.listen(PORT, () => {
      console.log(`The Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`An error occured during the connection process:`, error.message);
    process.exitCode = 1;
    await pool.end()
  }
};

startServer();
