import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function testStats() {
  console.log("Connecting to:", process.env.DATABASE_URL);
  const connection = await mysql.createConnection(process.env.DATABASE_URL!);
  
  try {
    console.log("Running aggregates...");
    const [users] = await connection.query(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN created_at >= DATE_FORMAT(NOW(),'%Y-%m-01') THEN 1 ELSE 0 END) AS new_this_month
       FROM users`
    );
    console.log("Users stats:", users);

    const [stores] = await connection.query(
      `SELECT COUNT(*) AS total,
              COUNT(*) AS active
       FROM stores`
    );
    console.log("Stores stats:", stores);

    const [books] = await connection.query("SELECT COUNT(*) AS total FROM books WHERE type = 'physical'");
    console.log("Books stats:", books);

    console.log("Running monthly data...");
    const [booksMonthly] = await connection.query(
      `SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS books
       FROM books
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY MIN(created_at) ASC`
    );
    console.log("Books monthly:", booksMonthly);

    const [usersMonthly] = await connection.query(
      `SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS users
       FROM users
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY MIN(created_at) ASC`
    );
    console.log("Users monthly:", usersMonthly);

  } catch (err) {
    console.error("Query Error:", err);
  } finally {
    await connection.end();
  }
}

testStats().catch(console.error);
