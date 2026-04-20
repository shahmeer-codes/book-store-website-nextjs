import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/admin/books — list ALL books platform-wide (admin only)
// Supports: search, type, storeId, minRating, sortBy, page, limit
export async function GET(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const search    = searchParams.get("search") ?? "";
    const type      = searchParams.get("type") ?? "";
    const storeId   = searchParams.get("storeId") ?? "";
    const minRating = searchParams.get("minRating") ?? "";
    const sortBy    = searchParams.get("sortBy") ?? "newest";
    const page      = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit     = Math.min(100, parseInt(searchParams.get("limit") ?? "50"));
    const offset    = (page - 1) * limit;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (type)      { conditions.push("b.type = ?");          params.push(type); }
    if (storeId)   { conditions.push("b.store_id = ?");      params.push(storeId); }
    if (minRating) { conditions.push("b.rating >= ?");       params.push(parseFloat(minRating)); }
    if (search)    {
      conditions.push("(b.title LIKE ? OR b.description LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const orderMap: Record<string, string> = {
      newest:     "b.created_at DESC",
      rating:     "b.rating DESC",
      price_asc:  "b.price ASC",
      price_desc: "b.price DESC",
    };
    const orderClause = orderMap[sortBy] ?? "b.created_at DESC";

    const books = await query<{
      id: number;
      store_id: number;
      title: string;
      description: string;
      price: number;
      rating: number;
      cover_image: string;
      type: string;
      created_at: string;
      store_name: string;
      owner_name: string;
      comment_count: number;
    }[]>(
      `SELECT b.*,
              s.name AS store_name,
              u.name AS owner_name,
              COUNT(DISTINCT c.id) AS comment_count
       FROM books b
       LEFT JOIN stores s   ON s.id = b.store_id
       LEFT JOIN users  u   ON u.id = s.owner_id
       LEFT JOIN comments c ON c.book_id = b.id
       ${whereClause}
       GROUP BY b.id
       ORDER BY ${orderClause}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const countRows = await query<{ total: number }[]>(
      `SELECT COUNT(*) AS total FROM books b ${whereClause}`,
      params
    );

    return NextResponse.json({
      success: true,
      data: books,
      pagination: { page, limit, total: countRows[0]?.total ?? 0 },
    });
  } catch (err) {
    console.error("[GET /api/admin/books]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/admin/books?id=<bookId> — admin hard-delete any book
export async function DELETE(req: NextRequest) {
  try {

    const { searchParams } = new URL(req.url);
    const bookId = searchParams.get("id");
    if (!bookId) {
      return NextResponse.json({ success: false, error: "Book id required" }, { status: 400 });
    }

    const book = await query<{ id: number }[]>(
      "SELECT id FROM books WHERE id = ?",
      [bookId]
    );
    if (!book[0]) {
      return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });
    }

    await query("DELETE FROM books WHERE id = ?", [bookId]);
    return NextResponse.json({ success: true, message: "Book deleted" });
  } catch (err) {
    console.error("[DELETE /api/admin/books]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
