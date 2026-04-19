import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

function isAdmin(sessionClaims: unknown) {
  return (sessionClaims as { metadata?: { role?: string } })?.metadata?.role === "admin";
}

// GET /api/admin/users — list all users (admin only)
export async function GET(req: NextRequest) {
  try {
    const { userId, sessionClaims } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (!isAdmin(sessionClaims)) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "50"));
    const offset = (page - 1) * limit;

    const whereClause = search ? "WHERE u.name LIKE ? OR u.email LIKE ?" : "";
    const searchParam = `%${search}%`;
    const params: unknown[] = search ? [searchParam, searchParam, limit, offset] : [limit, offset];

    const users = await query<{
      id: number; clerk_id: string; name: string; email: string;
      avatar_url: string; role: string; is_active: number; created_at: string;
      store_name?: string;
    }[]>(
      `SELECT u.*, s.name AS store_name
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
