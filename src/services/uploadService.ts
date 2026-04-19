import api from "./api";

/**
 * Upload a book cover image.
 * Returns the Cloudinary secure_url.
 */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post("/upload/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return data.data.url as string;
}

/**
 * Upload a chapter PDF.
 * Returns the created chapter record.
 */
export async function uploadChapterPdf(
  file: File,
  meta: {
    ebookId: string;
    title: string;
    chapterNumber: number;
    summary?: string;
    duration?: string;
  }
): Promise<{
  id: number;
  ebook_id: number;
  chapter_number: number;
  title: string;
  pdf_url: string;
}> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("ebookId", meta.ebookId);
  formData.append("title", meta.title);
  formData.append("chapterNumber", String(meta.chapterNumber));
  if (meta.summary) formData.append("summary", meta.summary);
  if (meta.duration) formData.append("duration", meta.duration);

  const { data } = await api.post("/chapters/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return data.data;
}
