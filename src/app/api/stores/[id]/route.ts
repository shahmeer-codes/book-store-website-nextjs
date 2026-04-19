import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/stores/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const rows = await query<{
      id: number; name: string; description: string; logo: string; banner: string;
      is_verified: number; tags: string; created_at: string;
      owner_name: string; book_count: number; ebook_count: number;
    }[]>(
      `SELECT s.*,
              u.name AS owner_name,
              COUNT(DISTINCT CASE WHEN b.type='physical' THEN b.id END) AS book_count,
              COUNT(DISTINCT CASE WHEN b.type='ebook' THEN b.id END) AS ebook_count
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
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await query<{ id: number; role: string }[]>(
      "SELECT id, role FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    const store = await query<{ id: number; owner_id: number }[]>(
      "SELECT id, owner_id FROM stores WHERE id = ?", [id]
    );
    if (!store[0]) return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });

    const isOwner = store[0].owner_id === dbUser[0].id;
    const isAdmin = dbUser[0].role === "admin";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, logo, banner, tags } = body;

    await query(
      `UPDATE stores SET
         name = COALESCE(?, name),
         description = COALESCE(?, description),
         logo = COALESCE(?, logo),
         banner = COALESCE(?, banner),
         tags = COALESCE(?, tags)
       WHERE id = ?`,
      [name ?? null, description ?? null, logo ?? null, banner ?? null,
       tags ? JSON.stringify(tags) : null, id]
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
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number; role: string }[]>(
      "SELECT id, role FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    const store = await query<{ owner_id: number }[]>(
      "SELECT owner_id FROM stores WHERE id = ?", [id]
    );
    if (!store[0]) return NextResponse.json({ success: false, error: "Store not found" }, { status: 404 });

    if (store[0].owner_id !== dbUser[0].id && dbUser[0].role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await query("DELETE FROM stores WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "Store deleted" });
  } catch (err) {
    console.error("[DELETE /api/stores/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
