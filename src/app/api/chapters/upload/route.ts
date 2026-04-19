import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";
import { uploadFile } from "@/lib/cloudinary";

// POST /api/chapters/upload — accept PDF, upload to Cloudinary, save to DB
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const ebookId = formData.get("ebookId") as string;
    const title = (formData.get("title") as string) ?? "Chapter";
    const chapterNumber = parseInt((formData.get("chapterNumber") as string) ?? "1");
    const summary = (formData.get("summary") as string) ?? "";
    const duration = (formData.get("duration") as string) ?? "20 min";

    if (!file) return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    if (!ebookId) return NextResponse.json({ success: false, error: "ebookId is required" }, { status: 400 });

    // Verify ebook exists
    const ebook = await query<{ id: number; book_id: number; owner_id: number }[]>(
      `SELECT e.id, e.book_id, s.owner_id
       FROM ebooks e
       INNER JOIN books b ON b.id = e.book_id
       INNER JOIN stores s ON s.id = b.store_id
       WHERE e.id = ?`,
      [ebookId]
    );
    if (!ebook[0]) return NextResponse.json({ success: false, error: "eBook not found" }, { status: 404 });

    // Ownership check
    const dbUser = await query<{ id: number; role: string }[]>(
      "SELECT id, role FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not synced" }, { status: 400 });
    if (ebook[0].owner_id !== dbUser[0].id && dbUser[0].role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    // Convert file to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload PDF to Cloudinary as raw
    const uploadResult = await uploadFile(buffer, "bookvault/ebooks", "raw");

    // Save chapter to DB
    const result = await query<{ insertId: number }>(
      `INSERT INTO chapters (ebook_id, chapter_number, title, summary, pdf_url, duration)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         summary = VALUES(summary),
         pdf_url = VALUES(pdf_url),
         duration = VALUES(duration)`,
      [ebookId, chapterNumber, title, summary, uploadResult.secure_url, duration]
    );

    // Update total_chapters count on ebook
    await query(
      `UPDATE ebooks SET total_chapters = (
         SELECT COUNT(*) FROM chapters WHERE ebook_id = ?
       ) WHERE id = ?`,
      [ebookId, ebookId]
    );

    const chapter = await query<unknown[]>(
      "SELECT * FROM chapters WHERE id = ?",
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: (chapter as unknown[])[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/chapters/upload]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
