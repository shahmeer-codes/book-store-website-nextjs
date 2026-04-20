import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/stores — list all stores
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "20"));
    const offset = (page - 1) * limit;

    // Schema: stores(id, owner_id, name, description, logo, created_at)
    const whereClause = search ? "WHERE s.name LIKE ? OR s.description LIKE ?" : "";
    const searchParam = `%${search}%`;
    const params: unknown[] = search ? [searchParam, searchParam, limit, offset] : [limit, offset];

    const rows = await query<{
      id: number;
      owner_id: number;
      name: string;
      description: string;
      logo: string;
      created_at: string;
      owner_name: string;
      book_count: number;
    }[]>(
      `SELECT s.*,
              u.name AS owner_name,
              COUNT(DISTINCT CASE WHEN b.type='physical' THEN b.id END) AS book_count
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

// POST /api/stores — create a store
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, logo_url } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: "Store name is required" }, { status: 400 });
    }

    // One store per user
    const existing = await query<{ id: number }[]>(
      "SELECT id FROM stores WHERE owner_id = ?",
      [session.userId]
    );
    if (existing[0]) {
      return NextResponse.json({ success: false, error: "You already have a store" }, { status: 409 });
    }

    // Schema: stores(id, owner_id, name, description, logo, created_at)
    const result = await query<{ insertId: number }>(
      `INSERT INTO stores (owner_id, name, description, logo)
       VALUES (?, ?, ?, ?)`,
      [session.userId, name.trim(), description ?? "", logo_url ?? ""]
    );

    // Upgrade role (schema only has 'user' | 'store_owner' | 'admin')
    // Correct role from schema.sql is 'store_owner'
    if (session.role === "user") {
      await query("UPDATE users SET role = 'store_owner' WHERE id = ?", [session.userId]);
    }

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
