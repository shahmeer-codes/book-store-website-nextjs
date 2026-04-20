import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/stores/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Schema: stores(id, owner_id, name, description, logo, created_at)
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
       WHERE s.id = ?
       GROUP BY s.id`,
      [id]
    );

    if (!rows[0]) {
      return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("[GET /api/stores/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/stores/[id]
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const store = await query<{ id: number; owner_id: number }[]>(
      "SELECT id, owner_id FROM stores WHERE id = ?",
      [id]
    );
    if (!store[0]) return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });

    const isOwner = store[0].owner_id === session.userId;
    const isAdmin = session.role === "admin";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, logo_url } = body;

    // Schema columns: name, description, logo
    await query(
      `UPDATE stores SET
         name  = COALESCE(?, name),
         description = COALESCE(?, description),
         logo    = COALESCE(?, logo)
       WHERE id = ?`,
      [name ?? null, description ?? null, logo_url ?? null, id]
    );

    const updated = await query<unknown[]>("SELECT * FROM stores WHERE id = ?", [id]);
    return NextResponse.json({ success: true, data: (updated as unknown[])[0] });
  } catch (err) {
    console.error("[PATCH /api/stores/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/stores/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const store = await query<{ owner_id: number }[]>(
      "SELECT owner_id FROM stores WHERE id = ?",
      [id]
    );
    if (!store[0]) return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });

    if (store[0].owner_id !== session.userId && session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await query("DELETE FROM stores WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "Store deleted" });
  } catch (err) {
    console.error("[DELETE /api/stores/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
