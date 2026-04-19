import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// GET /api/books
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") ?? "";
    const type = searchParams.get("type") ?? "";
    const search = searchParams.get("search") ?? "";
    const storeId = searchParams.get("storeId") ?? "";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(100, parseInt(searchParams.get("limit") ?? "20"));
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (category) { conditions.push("b.category = ?"); params.push(category); }
    if (type) { conditions.push("b.type = ?"); params.push(type); }
    if (storeId) { conditions.push("b.store_id = ?"); params.push(storeId); }
    if (search) {
      conditions.push("(b.title LIKE ? OR b.author LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const rows = await query<{
      id: number; title: string; author: string; description: string;
      price: number; category: string; cover_image: string; type: string;
      stock: number; rating: number; review_count: number;
      is_featured: number; is_trending: number; tags: string;
      published_at: string; store_id: number; store_name: string;
    }[]>(
      `SELECT b.*, s.name AS store_name
       FROM books b
       LEFT JOIN stores s ON s.id = b.store_id
       ${whereClause}
       ORDER BY b.published_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // Count total for pagination
    const countRows = await query<{ total: number }[]>(
      `SELECT COUNT(*) as total FROM books b ${whereClause}`,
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
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number; role: string }[]>(
      "SELECT id, role FROM users WHERE clerk_id = ?",
      [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not synced" }, { status: 400 });
    if (!["store_owner", "admin"].includes(dbUser[0].role)) {
      return NextResponse.json({ success: false, error: "Only store owners can add books" }, { status: 403 });
    }

    const store = await query<{ id: number }[]>(
      "SELECT id FROM stores WHERE owner_id = ?",
      [dbUser[0].id]
    );
    if (!store[0]) return NextResponse.json({ success: false, error: "You don't have a store yet" }, { status: 400 });

    const body = await req.json();
    const { title, author, description, price, category, coverImage, type, stock, tags } = body;

    if (!title?.trim()) return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });

    const result = await query<{ insertId: number }>(
      `INSERT INTO books
         (store_id, title, author, description, price, category, cover_image, type, stock, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        store[0].id, title.trim(), author ?? "", description ?? "",
        parseFloat(price ?? "0"), category ?? "Fiction",
        coverImage ?? "", type ?? "physical",
        parseInt(stock ?? "0"), JSON.stringify(tags ?? []),
      ]
    );

    const newBook = await query<unknown[]>(
      "SELECT * FROM books WHERE id = ?",
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: (newBook as unknown[])[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/books]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
