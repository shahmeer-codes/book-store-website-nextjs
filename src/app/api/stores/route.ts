import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/stores  — list all stores
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "20"));
    const offset = (page - 1) * limit;

    const whereClause = search
      ? "WHERE s.name LIKE ? OR s.description LIKE ?"
      : "";
    const searchParam = `%${search}%`;
    const params: unknown[] = search ? [searchParam, searchParam, limit, offset] : [limit, offset];

    const rows = await query<{
      id: number; name: string; description: string; logo: string; banner: string;
      is_verified: number; tags: string; created_at: string;
      owner_id: number; owner_name: string; owner_avatar: string;
      book_count: number; ebook_count: number;
    }[]>(
      `SELECT s.*,
              u.name AS owner_name, u.avatar_url AS owner_avatar,
              COUNT(DISTINCT CASE WHEN b.type='physical' THEN b.id END) AS book_count,
              COUNT(DISTINCT CASE WHEN b.type='ebook' THEN b.id END) AS ebook_count
       FROM stores s
       LEFT JOIN users u ON u.id = s.owner_id
       LEFT JOIN books b ON b.store_id = s.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`,
      params
    );

    return NextResponse.json({ success: true, data: rows });
  } catch (err) {
    console.error("[GET /api/stores]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/stores  — create a store
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?",
      [userId]
    );
    if (!dbUser[0]) {
      return NextResponse.json({ success: false, error: "User not synced. Call /api/users/sync first." }, { status: 400 });
    }

    const body = await req.json();
    const { name, description, logo, banner, tags } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: "Store name is required" }, { status: 400 });
    }

    // Only one store per user
    const existing = await query<{ id: number }[]>(
      "SELECT id FROM stores WHERE owner_id = ?",
      [dbUser[0].id]
    );
    if (existing[0]) {
      return NextResponse.json({ success: false, error: "You already have a store" }, { status: 409 });
    }

    const result = await query<{ insertId: number }>(
      `INSERT INTO stores (owner_id, name, description, logo, banner, tags)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [dbUser[0].id, name.trim(), description ?? "", logo ?? "", banner ?? "", JSON.stringify(tags ?? [])]
    );

    // Upgrade role to store_owner
    await query(
      "UPDATE users SET role = 'store_owner' WHERE id = ? AND role = 'user'",
      [dbUser[0].id]
    );

    const newStore = await query<{ id: number; name: string }[]>(
      "SELECT * FROM stores WHERE id = ?",
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: newStore[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/stores]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
