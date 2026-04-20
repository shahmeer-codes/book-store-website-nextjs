import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/books
// Query params: search, storeId, minRating, sortBy, page, limit
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search    = searchParams.get("search") ?? "";
    const storeId   = searchParams.get("storeId") ?? "";
    const minRating = searchParams.get("minRating") ?? "";
    const sortBy    = searchParams.get("sortBy") ?? "newest"; // newest | rating | price_asc | price_desc
    const page      = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit     = Math.min(100, parseInt(searchParams.get("limit") ?? "20"));
    const offset    = (page - 1) * limit;

    // Schema: books(id, store_id, title, description, price, rating, cover_image, type, created_at)
    const conditions: string[] = ["b.type = 'physical'"];
    const params: unknown[] = [];

    if (storeId)   { conditions.push("b.store_id = ?");                           params.push(storeId); }
    if (minRating) { conditions.push("b.rating >= ?");                            params.push(parseFloat(minRating)); }
    if (search)    {
      conditions.push("(b.title LIKE ? OR b.description LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // sortBy controls ORDER BY clause
    const orderMap: Record<string, string> = {
      newest:     "b.created_at DESC",
      rating:     "b.rating DESC",
      price_asc:  "b.price ASC",
      price_desc: "b.price DESC",
    };
    const orderClause = orderMap[sortBy] ?? "b.created_at DESC";

    const rows = await query<{
      id: number;
      store_id: number;
      title: string;
      author: string;
      description: string;
      price: number;
      rating: number;
      cover_image: string;
      type: string;
      created_at: string;
      name: string;
    }[]>(
      `SELECT b.*, s.name
       FROM books b
       LEFT JOIN stores s ON s.id = b.store_id
       ${whereClause}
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
      data: rows,
      pagination: { page, limit, total: countRows[0]?.total ?? 0 },
    });
  } catch (err) {
    console.error("[GET /api/books]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/books
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    // User must have a store (stores.owner_id references users.id)
    const store = await query<{ id: number }[]>(
      "SELECT id FROM stores WHERE owner_id = ?",
      [session.userId]
    );
    if (!store[0]) {
      return NextResponse.json({ success: false, error: "You don't have a store yet" }, { status: 400 });
    }

    const body = await req.json();
    // Schema columns: title, description, price, rating, cover_image, type, author, category, stock
    const { title, description, price, cover_image, author, category, stock } = body;

    if (!title?.trim()) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }

    const result = await query<{ insertId: number }>(
      `INSERT INTO books (store_id, title, description, price, cover_image, type, author, category, stock)
       VALUES (?, ?, ?, ?, ?, 'physical', ?, ?, ?)`,
      [
        store[0].id,
        title.trim(),
        description ?? "",
        parseFloat(price ?? "0"),
        cover_image ?? "",
        author ?? "",
        category ?? "",
        parseInt(stock ?? "0")
      ]
    );

    const newBook = await query<unknown[]>(
      "SELECT b.*, s.name FROM books b LEFT JOIN stores s ON s.id = b.store_id WHERE b.id = ?",
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: (newBook as unknown[])[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/books]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
