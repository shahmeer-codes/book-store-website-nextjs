import mysql from "mysql2/promise";

// Singleton pool — reuses the same pool across Next.js hot reloads in dev,
// and across module evaluations in production serverless workers.
const globalForDb = global as unknown as { _pool: mysql.Pool | undefined };

const pool =
  globalForDb._pool ??
  mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

if (process.env.NODE_ENV !== "production") {
  // Persist pool across hot reloads in dev to avoid exhausting connections
  globalForDb._pool = pool;
}

// Verify connectivity once at startup (non-blocking)
pool
  .getConnection()
  .then((conn) => {
    console.log("✅ MySQL connected (BookVault)");
    conn.release();
  })
  .catch((err: Error) => {
    console.error("❌ MySQL connection failed:", err.message);
  });

/**
 * Execute a parameterised SQL query and return typed rows.
 *
 * @example
 * const users = await query<User[]>('SELECT * FROM users WHERE id = ?', [id]);
 */
export async function query<T = unknown>(
  sql: string,
  params?: unknown[]
): Promise<T> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [rows] = await pool.query(sql, params as any[]);
    return rows as T;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("DB Query Error:", msg, "\nSQL:", sql);
    throw new Error(`Database error: ${msg}`);
  }
}

export default pool;
