import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/admin/stats — real platform-wide aggregates
export async function GET(req: NextRequest) {
  try {
    const { userId, sessionClaims } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const role = (sessionClaims?.metadata as { role?: string })?.role ?? "user";
    if (role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const [users, stores, books, ebooks] = await Promise.all([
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
      query<{ total: number }[]>("SELECT COUNT(*) AS total FROM books WHERE type = 'ebook'"),
    ]);

    // Monthly data for charts — last 6 months
    const monthly = await query<{ month: string; books: number; users: number }[]>(
      `SELECT
         DATE_FORMAT(created_at, '%b') AS month,
         COUNT(*) AS books,
         0 AS users
       FROM books
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY MIN(created_at) ASC`
    );

    return NextResponse.json({
      success: true,
      data: {
        totalUsers: users[0]?.total ?? 0,
        newUsersThisMonth: users[0]?.new_this_month ?? 0,
        totalStores: stores[0]?.total ?? 0,
        activeStores: stores[0]?.active ?? 0,
        totalBooks: books[0]?.total ?? 0,
        totalEbooks: ebooks[0]?.total ?? 0,
        monthlyData: monthly,
      },
    });
  } catch (err) {
    console.error("[GET /api/admin/stats]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
