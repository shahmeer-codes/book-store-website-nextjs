import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// POST /api/comments — add a comment
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not synced" }, { status: 400 });

    const body = await req.json();
    const { bookId, content, rating } = body;

    if (!bookId || !content?.trim()) {
      return NextResponse.json({ success: false, error: "bookId and content are required" }, { status: 400 });
    }

    const ratingVal = Math.min(5, Math.max(1, parseInt(rating ?? "5")));

    const result = await query<{ insertId: number }>(
      `INSERT INTO comments (book_id, user_id, content, rating) VALUES (?, ?, ?, ?)`,
      [bookId, dbUser[0].id, content.trim(), ratingVal]
    );

    // Update book average rating
    await query(
      `UPDATE books SET
         rating = (SELECT AVG(rating) FROM comments WHERE book_id = ?),
         review_count = (SELECT COUNT(*) FROM comments WHERE book_id = ?)
       WHERE id = ?`,
      [bookId, bookId, bookId]
    );

    const comment = await query<{
      id: number; content: string; rating: number; created_at: string;
      user_name: string; user_avatar: string;
    }[]>(
      `SELECT c.*, u.name AS user_name, u.avatar_url AS user_avatar
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`,
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: comment[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/comments]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
