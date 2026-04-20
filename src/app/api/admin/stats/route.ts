import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/admin/stats — real platform-wide aggregates
export async function GET(req: NextRequest) {
  try {

    const [users, stores, books] = await Promise.all([
      query<{ total: number; new_this_month: number }[]>(
        `SELECT COUNT(*) AS total,
                SUM(CASE WHEN created_at >= DATE_FORMAT(NOW(),'%Y-%m-01') THEN 1 ELSE 0 END) AS new_this_month
         FROM users`
      ),
      query<{ total: number; active: number }[]>(
        `SELECT COUNT(*) AS total,
                COUNT(*) AS active
         FROM stores`
      ),
      query<{ total: number }[]>("SELECT COUNT(*) AS total FROM books WHERE type = 'physical'"),
    ]);

    // Monthly data for charts — last 6 months
    const [booksMonthly, usersMonthly] = await Promise.all([
      query<{ month: string; books: number }[]>(
        `SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS books
         FROM books
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m'), DATE_FORMAT(created_at, '%b')
         ORDER BY DATE_FORMAT(created_at, '%Y-%m') ASC`
      ),
      query<{ month: string; users: number }[]>(
        `SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS users
         FROM users
         WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
         GROUP BY DATE_FORMAT(created_at, '%Y-%m'), DATE_FORMAT(created_at, '%b')
         ORDER BY DATE_FORMAT(created_at, '%Y-%m') ASC`
      ),
    ]);

    // Merge monthly data (ensuring same months are aligned)
    const monthMap: Record<string, { month: string; books: number; users: number }> = {};
    
    // Last 6 months labels
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const m = d.toLocaleString("default", { month: "short" });
      monthMap[m] = { month: m, books: 0, users: 0 };
    }

    booksMonthly.forEach((row) => { if (monthMap[row.month]) monthMap[row.month].books = row.books; });
    usersMonthly.forEach((row) => { if (monthMap[row.month]) monthMap[row.month].users = row.users; });

    const monthly = Object.values(monthMap);

    return NextResponse.json({
      success: true,
      data: {
        totalUsers: users[0]?.total ?? 0,
        newUsersThisMonth: users[0]?.new_this_month ?? 0,
        totalStores: stores[0]?.total ?? 0,
        activeStores: stores[0]?.active ?? 0,
        totalBooks: books[0]?.total ?? 0,
        monthlyData: monthly,
      },
    });
  } catch (err) {
    console.error("[GET /api/admin/stats]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
