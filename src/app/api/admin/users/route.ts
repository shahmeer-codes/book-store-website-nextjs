import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/admin/users — list all users (admin only)
// Schema: users(id, clerk_id, name, email, avatar_url, role, is_active, created_at)
// Schema: stores(id, owner_id, name, description, logo, ...)
export async function GET(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const page   = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
    const limit  = Math.min(100, parseInt(searchParams.get("limit") ?? "50"));
    const offset = (page - 1) * limit;

    // Schema uses: users.name, users.email, users.role, users.avatar_url, users.is_active
    // Schema uses: stores.owner_id (FK), stores.name (canonical)
    const whereClause = search ? "WHERE u.name LIKE ? OR u.email LIKE ?" : "";
    const searchParam = `%${search}%`;
    const params: unknown[] = search
      ? [searchParam, searchParam, limit, offset]
      : [limit, offset];

    const users = await query<{
      id: number;
      clerk_id: string;
      name: string;
      email: string;
      avatar_url?: string;
      role: string;
      is_active: number | boolean;
      created_at: string;
      store_name?: string; // Aliased from s.name
    }[]>(
      `SELECT u.*,
              s.name AS store_name
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      params
    );

    const countRows = await query<{ total: number }[]>(
      `SELECT COUNT(*) AS total FROM users u ${whereClause}`,
      search ? [searchParam, searchParam] : []
    );

    return NextResponse.json({
      success: true,
      data: users,
      pagination: { page, limit, total: countRows[0]?.total ?? 0 },
    });
  } catch (err) {
    console.error("[GET /api/admin/users]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/admin/users?id=<userId> — update a user's role (admin only)
// Schema: users.role ENUM('user','admin')
export async function PATCH(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const targetId = searchParams.get("id");
    if (!targetId) return NextResponse.json({ success: false, error: "User id required" }, { status: 400 });

    const body = await req.json();
    const role = body.role as string;
    if (!["user", "store_owner", "admin"].includes(role)) {
      return NextResponse.json({ success: false, error: "role must be 'user', 'store_owner', or 'admin'" }, { status: 400 });
    }

    await query("UPDATE users SET role = ? WHERE id = ?", [role, targetId]);

    const updated = await query<{ id: number; name: string; email: string; role: string }[]>(
      "SELECT id, name, email, role FROM users WHERE id = ?",
      [targetId]
    );

    return NextResponse.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error("[PATCH /api/admin/users]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/admin/users?id=<userId> — delete a user (admin only)
export async function DELETE(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const targetId = searchParams.get("id");
    if (!targetId) return NextResponse.json({ success: false, error: "User id required" }, { status: 400 });

    await query("DELETE FROM users WHERE id = ?", [targetId]);
    return NextResponse.json({ success: true, message: "User deleted" });
  } catch (err) {
    console.error("[DELETE /api/admin/users]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
