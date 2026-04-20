import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/wishlist — authenticated user's wishlist
// Schema: wishlist(id, user_id, book_id, created_at)
// Schema: books(id, store_id, title, description, price, rating, image_url, type, created_at)
export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const items = await query<{
      id: number;
      book_id: number;
      created_at: string;
      title: string;
      author: string;
      description: string;
      price: number;
      rating: number;
      category: string;
      cover_image: string;
      type: string;
      review_count: number;
      store_id: number;
      store_name: string;
    }[]>(
      `SELECT w.id, w.book_id, w.created_at,
              b.title, b.author, b.description, b.price, b.rating, b.category,
              b.cover_image, b.type, b.review_count, b.store_id,
              s.name AS store_name
       FROM wishlist w
       INNER JOIN books b  ON b.id  = w.book_id
       LEFT JOIN stores s  ON s.id  = b.store_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [session.userId]
    );

    return NextResponse.json({ success: true, data: items });
  } catch (err) {
    console.error("[GET /api/wishlist]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/wishlist — add book to wishlist
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { bookId } = body;
    if (!bookId) return NextResponse.json({ success: false, error: "bookId is required" }, { status: 400 });

    const book = await query<{ id: number }[]>("SELECT id FROM books WHERE id = ?", [bookId]);
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    await query(
      `INSERT IGNORE INTO wishlist (user_id, book_id) VALUES (?, ?)`,
      [session.userId, bookId]
    );

    const item = await query<{ id: number }[]>(
      "SELECT id FROM wishlist WHERE user_id = ? AND book_id = ?",
      [session.userId, bookId]
    );

    return NextResponse.json({ success: true, data: { id: item[0].id, bookId } }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/wishlist]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
