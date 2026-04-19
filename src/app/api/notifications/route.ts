import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/notifications — user's notifications
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: true, data: [] });

    const notifications = await query<{
      id: number; type: string; title: string; message: string;
      is_read: number; book_id?: number; store_id?: number; created_at: string;
    }[]>(
      `SELECT * FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
      [dbUser[0].id]
    );

    return NextResponse.json({ success: true, data: notifications });
  } catch (err) {
    console.error("[GET /api/notifications]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
