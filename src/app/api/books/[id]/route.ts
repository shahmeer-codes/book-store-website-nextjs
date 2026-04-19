import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/books/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const rows = await query<{
      id: number; title: string; author: string; description: string;
      price: number; category: string; cover_image: string; type: string;
      stock: number; rating: number; review_count: number;
      is_featured: number; is_trending: number; tags: string;
      published_at: string; store_id: number; store_name: string;
    }[]>(
      `SELECT b.*, s.name AS store_name, s.logo AS store_logo
       FROM books b
       LEFT JOIN stores s ON s.id = b.store_id
       WHERE b.id = ?`,
      [id]
    );

    if (!rows[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("[GET /api/books/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// PATCH /api/books/[id]
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number; role: string }[]>(
      "SELECT id, role FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    const book = await query<{ store_id: number; owner_id: number }[]>(
      "SELECT b.store_id, s.owner_id FROM books b LEFT JOIN stores s ON s.id = b.store_id WHERE b.id = ?",
      [id]
    );
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    const isOwner = book[0].owner_id === dbUser[0].id;
    if (!isOwner && dbUser[0].role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { title, author, description, price, category, coverImage, stock, tags } = body;

    await query(
      `UPDATE books SET
         title = COALESCE(?, title),
         author = COALESCE(?, author),
         description = COALESCE(?, description),
         price = COALESCE(?, price),
         category = COALESCE(?, category),
         cover_image = COALESCE(?, cover_image),
         stock = COALESCE(?, stock),
         tags = COALESCE(?, tags)
       WHERE id = ?`,
      [title ?? null, author ?? null, description ?? null, price ?? null,
       category ?? null, coverImage ?? null, stock ?? null,
       tags ? JSON.stringify(tags) : null, id]
    );

    const updated = await query<unknown[]>("SELECT * FROM books WHERE id = ?", [id]);
    return NextResponse.json({ success: true, data: (updated as unknown[])[0] });
  } catch (err) {
    console.error("[PATCH /api/books/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/books/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number; role: string }[]>(
      "SELECT id, role FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    const book = await query<{ owner_id: number }[]>(
      "SELECT s.owner_id FROM books b LEFT JOIN stores s ON s.id = b.store_id WHERE b.id = ?",
      [id]
    );
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    if (book[0].owner_id !== dbUser[0].id && dbUser[0].role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await query("DELETE FROM books WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "Book deleted" });
  } catch (err) {
    console.error("[DELETE /api/books/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
