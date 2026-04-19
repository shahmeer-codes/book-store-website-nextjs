import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/chapters/[ebookId] — all chapters for an ebook, sorted
export async function GET(req: NextRequest, { params }: { params: Promise<{ ebookId: string }> }) {
  try {
    const { ebookId } = await params;
    const chapters = await query<{
      id: number; ebook_id: number; chapter_number: number;
      title: string; summary: string; pdf_url: string; duration: string;
    }[]>(
      `SELECT * FROM chapters WHERE ebook_id = ? ORDER BY chapter_number ASC`,
      [ebookId]
    );

    return NextResponse.json({ success: true, data: chapters });
  } catch (err) {
    console.error("[GET /api/chapters/[ebookId]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
