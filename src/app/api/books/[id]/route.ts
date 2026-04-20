import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/books/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Schema: books(id, store_id, title, author, description, price, category, rating, cover_image, type, stock, review_count, created_at)
    const rows = await query<{
      id: number;
      store_id: number;
      title: string;
      author: string;
      description: string;
      price: number;
      category: string;
      rating: number;
      cover_image: string;
      type: string;
      stock: number;
      review_count: number;
      created_at: string;
      store_name: string;
    }[]>(
      `SELECT b.*, s.name AS store_name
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
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    // Get book with store ownership via user_id
    const book = await query<{ store_id: number; user_id: number }[]>(
      `SELECT b.store_id, s.owner_id AS user_id
       FROM books b
       LEFT JOIN stores s ON s.id = b.store_id
       WHERE b.id = ?`,
      [id]
    );
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    const isOwner = book[0].user_id === session.userId;
    if (!isOwner && session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    // Update schema columns: title, author, description, price, category, cover_image, type, stock
    const { title, author, description, price, category, cover_image, type, stock } = body;

    await query(
      `UPDATE books SET
         title       = COALESCE(?, title),
         author      = COALESCE(?, author),
         description = COALESCE(?, description),
         price       = COALESCE(?, price),
         category    = COALESCE(?, category),
         cover_image = COALESCE(?, cover_image),
         type        = COALESCE(?, type),
         stock       = COALESCE(?, stock)
       WHERE id = ?`,
      [
        title ?? null,
        author ?? null,
        description ?? null,
        price ?? null,
        category ?? null,
        cover_image ?? null,
        type ?? null,
        stock ?? null,
        id
      ]
    );

    const updated = await query<unknown[]>(
      "SELECT b.*, s.name AS store_name FROM books b LEFT JOIN stores s ON s.id = b.store_id WHERE b.id = ?",
      [id]
    );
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
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const book = await query<{ user_id: number }[]>(
      "SELECT s.owner_id AS user_id FROM books b LEFT JOIN stores s ON s.id = b.store_id WHERE b.id = ?",
      [id]
    );
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    if (book[0].user_id !== session.userId && session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await query("DELETE FROM books WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "Book deleted" });
  } catch (err) {
    console.error("[DELETE /api/books/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
