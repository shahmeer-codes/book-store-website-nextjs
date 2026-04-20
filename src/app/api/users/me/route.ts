import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/users/me — return the current Clerk user's DB record + their store if any
// Schema: users(id, clerk_id, name, email, avatar_url, role, is_active, created_at)
// Schema: stores(id, owner_id, name, description, logo, ...)
export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const rows = await query<{
      id: number;
      clerk_id: string;
      name: string;
      email: string;
      avatar_url?: string;
      role: string;
      is_active: number | boolean;
      created_at: string;
      store_id?: number;
      store_name?: string; // alias for s.name
    }[]>(
      // stores.owner_id is the FK back to users.id
      `SELECT u.*,
              s.id        AS store_id,
              s.name      AS store_name
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [session.userId]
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
