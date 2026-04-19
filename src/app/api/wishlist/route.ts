import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/wishlist — authenticated user's wishlist
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: true, data: [] });

    const items = await query<{
      id: number; book_id: number; created_at: string;
      title: string; author: string; description: string;
      price: number; cover_image: string; type: string;
      category: string; rating: number; review_count: number;
      store_id: number; store_name: string; tags: string;
    }[]>(
      `SELECT w.id, w.book_id, w.created_at,
              b.title, b.author, b.description, b.price, b.cover_image,
              b.type, b.category, b.rating, b.review_count, b.store_id, b.tags,
              s.name AS store_name
       FROM wishlist w
       INNER JOIN books b ON b.id = w.book_id
       LEFT JOIN stores s ON s.id = b.store_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [dbUser[0].id]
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
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not synced" }, { status: 400 });

    const body = await req.json();
    const { bookId } = body;
    if (!bookId) return NextResponse.json({ success: false, error: "bookId is required" }, { status: 400 });

    // Check book exists
    const book = await query<{ id: number }[]>("SELECT id FROM books WHERE id = ?", [bookId]);
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    await query(
      `INSERT IGNORE INTO wishlist (user_id, book_id) VALUES (?, ?)`,
      [dbUser[0].id, bookId]
    );

    const item = await query<{ id: number }[]>(
      "SELECT id FROM wishlist WHERE user_id = ? AND book_id = ?",
      [dbUser[0].id, bookId]
    );

    return NextResponse.json({ success: true, data: { id: item[0].id, bookId } }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/wishlist]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
