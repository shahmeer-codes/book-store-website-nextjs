import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/stores/my — get the logged-in user's own store
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const rows = await query<{
      id: number; name: string; description: string; logo: string; banner: string;
      is_verified: number; tags: string; created_at: string;
      book_count: number; ebook_count: number;
    }[]>(
      `SELECT s.*,
              COUNT(DISTINCT CASE WHEN b.type='physical' THEN b.id END) AS book_count,
              COUNT(DISTINCT CASE WHEN b.type='ebook' THEN b.id END) AS ebook_count
       FROM stores s
       INNER JOIN users u ON u.id = s.owner_id
       LEFT JOIN books b ON b.store_id = s.id
       WHERE u.clerk_id = ?
       GROUP BY s.id
       LIMIT 1`,
      [userId]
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
