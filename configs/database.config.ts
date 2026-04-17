// db.ts
import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    database: "wallet",
    waitForConnections: true,
    connectionLimit: 10,
});


(async () => {
    try {
        const connection = await pool.getConnection();
        console.log("Database connected successfully!");
        connection.release();
    }
    catch (error) {
        console.error("Error connecting to the database:", error);
    }
})();

export default pool;

