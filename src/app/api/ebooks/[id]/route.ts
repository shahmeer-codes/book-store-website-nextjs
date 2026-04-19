import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/ebooks/[id] — get ebook with all chapters
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    // Look up ebook by book_id
    const ebook = await query<{
      id: number; book_id: number; total_chapters: number;
      title: string; author: string; description: string;
      cover_image: string; category: string; rating: number;
      review_count: number; store_id: number; store_name: string;
    }[]>(
      `SELECT e.*, b.title, b.author, b.description, b.cover_image,
              b.category, b.rating, b.review_count, b.store_id, s.name AS store_name
       FROM ebooks e
       INNER JOIN books b ON b.id = e.book_id
       LEFT JOIN stores s ON s.id = b.store_id
       WHERE e.book_id = ? OR e.id = ?`,
      [id, id]
    );

    if (!ebook[0]) return NextResponse.json({ success: false, error: "eBook not found" }, { status: 404 });

    const chapters = await query<{
      id: number; ebook_id: number; chapter_number: number;
      title: string; summary: string; pdf_url: string; duration: string;
    }[]>(
      `SELECT * FROM chapters WHERE ebook_id = ? ORDER BY chapter_number ASC`,
      [ebook[0].id]
    );

    return NextResponse.json({ success: true, data: { ...ebook[0], chapters } });
  } catch (err) {
    console.error("[GET /api/ebooks/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
