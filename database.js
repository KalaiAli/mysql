import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",     // 127.0.0.1
  user: "root",
  password: "root",
  database: "stock",
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,    // nbre of connection working in the same time
  queueLimit: 0,
});

// Test database connection
try {
  const connection = await db.getConnection();

  console.log("DB Connected");

  connection.release();
} catch (error) {
  console.log("DB Connection Failed:", error.message);
}

export default db;
