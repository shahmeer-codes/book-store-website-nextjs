import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// POST /api/comments — add a comment/review
// Schema: comments(id, user_id, book_id, comment, rating, created_at)
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    // Schema uses "comment" column, not "content"
    const { bookId, comment, rating } = body;

    if (!bookId || !comment?.trim()) {
      return NextResponse.json({ success: false, error: "bookId and comment are required" }, { status: 400 });
    }

    const ratingVal = Math.min(5, Math.max(1, parseInt(rating ?? "5")));

    // Schema: comments(id, user_id, book_id, comment, rating, created_at)
    const result = await query<{ insertId: number }>(
      `INSERT INTO comments (book_id, user_id, comment, rating) VALUES (?, ?, ?, ?)`,
      [bookId, session.userId, comment.trim(), ratingVal]
    );

    // Update book average rating from comments
    await query(
      `UPDATE books SET rating = (
         SELECT AVG(rating) FROM comments WHERE book_id = ?
       ) WHERE id = ?`,
      [bookId, bookId]
    );

    // Return fresh comment with user name
    const inserted = await query<{
      id: number; comment: string; rating: number; created_at: string; user_name: string;
    }[]>(
      `SELECT c.id, c.comment, c.rating, c.created_at, u.name AS user_name
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`,
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: inserted[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/comments]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
