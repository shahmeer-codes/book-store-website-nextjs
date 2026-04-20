import { query } from "../lib/db";

async function probe() {
  console.log("--- Probing MySQL Schema ---");
  try {
    const tables = await query<any[]>("SHOW TABLES");
    console.log("Tables found:", tables.map(t => Object.values(t)[0]));

    for (const t of tables) {
      const tableName = Object.values(t)[0];
      const columns = await query<any[]>(`DESCRIBE ${tableName}`);
      console.log(`\nTable: ${tableName}`);
      console.table(columns.map(c => ({ Field: c.Field, Type: c.Type, Null: c.Null })));
    }
  } catch (err) {
    console.error("Probe error:", err);
  } finally {
    process.exit();
  }
}

probe();
