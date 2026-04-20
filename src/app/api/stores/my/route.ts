import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/stores/my — get the logged-in user's own store
export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Schema: stores(id, owner_id, name, description, logo, created_at)
    const rows = await query<{
      id: number;
      owner_id: number;
      name: string;
      description: string;
      logo: string;
      created_at: string;
      book_count: number;
    }[]>(
      `SELECT s.*,
              COUNT(DISTINCT CASE WHEN b.type='physical' THEN b.id END) AS book_count
       FROM stores s
       INNER JOIN users u ON u.id = s.owner_id
       LEFT JOIN books b ON b.store_id = s.id
       WHERE u.id = ?
       GROUP BY s.id
       LIMIT 1`,
      [session.userId]
    );

    if (!rows[0]) {
      return NextResponse.json({ success: true, data: null });
    }

    return NextResponse.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("[GET /api/stores/my]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
