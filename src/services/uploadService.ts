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
