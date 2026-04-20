import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function check() {
  console.log("DATABASE_URL:", process.env.DATABASE_URL);
  const connection = await mysql.createConnection(process.env.DATABASE_URL!);
  
  const [tables] = await connection.query("SHOW TABLES");
  console.log("Tables:", tables);

  const tablesList = ["users", "stores", "books"];
  
  for (const table of tablesList) {
    try {
      const [columns] = await connection.query(`SHOW COLUMNS FROM ${table}`);
      console.log(`\nTable: ${table}`);
      console.table(columns);
    } catch (e) {
      console.error(`Error showing columns for ${table}:`, e);
    }
  }
  
  await connection.end();
}

check().catch(console.error);
