import mysql from "mysql2/promise";

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Verify connection on startup
pool.getConnection().then(conn => {
  console.log("✅ MySQL connected");
  conn.release();
}).catch(err => {
  console.error("❌ MySQL connection failed:", err.message);
});

export async function query<T = unknown>(sql: string, params?: unknown[]): Promise<T> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [rows] = await pool.execute(sql, params as any[]);
    return rows as T;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("DB Query Error:", msg, "\nSQL:", sql);
    throw new Error(`Database error: ${msg}`);
  }
}

export default pool;
