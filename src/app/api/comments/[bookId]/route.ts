import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/comments/[bookId]
export async function GET(req: NextRequest, { params }: { params: Promise<{ bookId: string }> }) {
  try {
    const { bookId } = await params;
    const comments = await query<{
      id: number; content: string; rating: number; created_at: string;
      user_name: string; user_avatar: string;
    }[]>(
      `SELECT c.id, c.content, c.rating, c.created_at,
              u.name AS user_name, u.avatar_url AS user_avatar
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.book_id = ?
       ORDER BY c.created_at DESC`,
      [bookId]
    );

    return NextResponse.json({ success: true, data: comments });
  } catch (err) {
    console.error("[GET /api/comments/[bookId]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
