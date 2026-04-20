import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

/**
 * GET /api/reviews?bookId=...
 * Fetches all reviews for a specific book.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const bookId = searchParams.get("bookId");

    if (!bookId) {
      return NextResponse.json({ success: false, error: "Book ID is required." }, { status: 400 });
    }

    // Schema: comments(id, user_id, book_id, comment, rating, created_at)
    const reviews = await query<any[]>(
      `SELECT c.*, u.name as user_name, u.avatar_url as user_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.book_id = ?
       ORDER BY c.created_at DESC`,
      [bookId]
    );

    return NextResponse.json({ success: true, data: reviews });
  } catch (error) {
    console.error("[GET /api/reviews] Error:", error);
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}

/**
 * POST /api/reviews
 * Creates a new book review and updates book aggregate statistics.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { bookId, rating, comment } = await req.json();

    if (!bookId || !rating || !comment?.trim()) {
      return NextResponse.json({ 
        success: false, 
        error: "Book ID, rating (1-5), and comment are required." 
      }, { status: 400 });
    }

    const numericRating = Math.min(5, Math.max(1, parseInt(rating)));

    // 1. Insert the review into the comments table
    const result = await query<{ insertId: number }>(
      "INSERT INTO comments (book_id, user_id, comment, rating) VALUES (?, ?, ?, ?)",
      [bookId, session.userId, comment.trim(), numericRating]
    );

    // 2. Synchronize book aggregate statistics (rating average and review_count)
    // We recalculate from the source of truth (comments table) for simplicity and reliability.
    await query(
      `UPDATE books SET 
        rating = (SELECT COALESCE(AVG(rating), 0) FROM comments WHERE book_id = ?),
        review_count = (SELECT COUNT(*) FROM comments WHERE book_id = ?)
       WHERE id = ?`,
      [bookId, bookId, bookId]
    );

    // 3. Fetch the newly created review with user details for immediate response
    const inserted = await query<any[]>(
      `SELECT c.*, u.name as user_name, u.avatar_url as user_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ 
      success: true, 
      data: inserted[0],
      message: "Review successfully synchronized." 
    }, { status: 201 });

  } catch (error) {
    console.error("[POST /api/reviews] Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Internal failure during review synchronization." 
    }, { status: 500 });
  }
}
