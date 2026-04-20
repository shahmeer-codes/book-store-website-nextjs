import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/admin/stores — list ALL stores platform-wide (admin only)
// Supports: search, page, limit
export async function GET(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? "";
    const page   = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
    const limit  = Math.min(100, parseInt(searchParams.get("limit") ?? "50"));
    const offset = (page - 1) * limit;

    const whereClause = search
      ? "WHERE s.name LIKE ? OR s.description LIKE ?"
      : "";
    const searchParam = `%${search}%`;
    const params: unknown[] = search
      ? [searchParam, searchParam, limit, offset]
      : [limit, offset];

    // Schema: stores(id, owner_id, name, description, logo, created_at)
    // Joined:  users(name, email), aggregated book counts (strictly physical)
    const stores = await query<{
      id: number;
      owner_id: number;
      name: string;
      description: string;
      logo: string;
      banner: string;
      created_at: string;
      owner_name: string;
      owner_email: string;
      book_count: number;
      total_books: number;
    }[]>(
      `SELECT s.*,
              u.name  AS owner_name,
              u.email AS owner_email,
              COUNT(DISTINCT b.id) AS book_count,
              COUNT(DISTINCT b.id) AS total_books
       FROM stores s
       LEFT JOIN users u ON u.id = s.owner_id
       LEFT JOIN books b ON b.store_id = s.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`,
      params
    );

    const countRows = await query<{ total: number }[]>(
      `SELECT COUNT(*) AS total FROM stores s ${whereClause}`,
      search ? [searchParam, searchParam] : []
    );

    return NextResponse.json({
      success: true,
      data: stores,
      pagination: { page, limit, total: countRows[0]?.total ?? 0 },
    });
  } catch (err) {
    console.error("[GET /api/admin/stores]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/admin/stores?id=<storeId> — admin hard-delete any store + cascade
export async function DELETE(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("id");
    if (!storeId) {
      return NextResponse.json({ success: false, error: "Store id required" }, { status: 400 });
    }

    const store = await query<{ id: number }[]>(
      "SELECT id FROM stores WHERE id = ?",
      [storeId]
    );
    if (!store[0]) {
      return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });
    }

    // Cascades: books, wishlist, comments (via FK ON DELETE CASCADE)
    await query("DELETE FROM stores WHERE id = ?", [storeId]);
    return NextResponse.json({ success: true, message: "Store deleted" });
  } catch (err) {
    console.error("[DELETE /api/admin/stores]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/admin/stores?id=<storeId> — admin update any store fields
export async function PATCH(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const storeId = searchParams.get("id");
    if (!storeId) {
      return NextResponse.json({ success: false, error: "Store id required" }, { status: 400 });
    }

    const body = await req.json() as { name?: string; description?: string; logo_url?: string };
    const { name, description, logo_url } = body;

    await query(
      `UPDATE stores SET
         name  = COALESCE(?, name),
         description = COALESCE(?, description),
         logo    = COALESCE(?, logo)
       WHERE id = ?`,
      [name ?? null, description ?? null, logo_url ?? null, storeId]
    );

    const updated = await query<unknown[]>("SELECT * FROM stores WHERE id = ?", [storeId]);
    return NextResponse.json({ success: true, data: (updated as unknown[])[0] });
  } catch (err) {
    console.error("[PATCH /api/admin/stores]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
