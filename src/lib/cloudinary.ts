import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
  secure_url: string;
  public_id: string;
  format: string;
  bytes: number;
}

/**
 * Upload a Buffer or base64 string to Cloudinary.
 * @param data   - Buffer or base64 data URI
 * @param folder - Cloudinary folder name (e.g. "books", "ebooks")
 * @param resourceType - "image" | "raw" (raw for PDFs)
 */
export async function uploadFile(
  data: Buffer | string,
  folder: string,
  resourceType: "image" | "raw" | "video" = "image"
): Promise<UploadResult> {
  const input = Buffer.isBuffer(data)
    ? `data:application/octet-stream;base64,${data.toString("base64")}`
    : data;

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      input,
      {
        folder,
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result as UploadResult);
      }
    );
  });
}

export { cloudinary };
