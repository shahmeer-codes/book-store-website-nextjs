import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const rows = await query<{
      id: number; clerk_id: string; name: string; email: string;
      avatar_url: string; role: string; is_active: number; created_at: string;
      store_id?: number;
    }[]>(
      `SELECT u.*, s.id as store_id
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       WHERE u.clerk_id = ?
       LIMIT 1`,
      [userId]
    );

    if (!rows[0]) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("[/api/users/me]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
