import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// POST /api/ebooks — create ebook record for an existing book
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { bookId } = body;

    if (!bookId) return NextResponse.json({ success: false, error: "bookId is required" }, { status: 400 });

    // Ensure book exists and belongs to this user
    const book = await query<{ id: number; type: string; owner_id: number }[]>(
      `SELECT b.id, b.type, s.owner_id
       FROM books b
       LEFT JOIN stores s ON s.id = b.store_id
       WHERE b.id = ?`,
      [bookId]
    );
    if (!book[0]) return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0] || book[0].owner_id !== dbUser[0].id) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    // Upsert ebook entry
    await query(
      `INSERT INTO ebooks (book_id) VALUES (?) ON DUPLICATE KEY UPDATE book_id = book_id`,
      [bookId]
    );

    // Ensure book type is set to ebook
    await query("UPDATE books SET type = 'ebook', price = 0 WHERE id = ?", [bookId]);

    const ebook = await query<unknown[]>("SELECT * FROM ebooks WHERE book_id = ?", [bookId]);
    return NextResponse.json({ success: true, data: (ebook as unknown[])[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/ebooks]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
