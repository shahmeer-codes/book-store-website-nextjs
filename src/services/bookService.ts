import api from "./api";

export interface Book {
  id: number | string;
  title: string;
  author: string;
  description: string;
  price: number;
  rating: number;
  review_count?: number;
  reviewCount?: number;
  category: string;
  cover_image?: string;
  coverImage?: string;
  store_id?: number | string;
  storeId?: string;
  store_name?: string;
  storeName?: string;
  type: "physical" | "ebook";
  tags: string[] | string;
  published_at?: string;
  publishedAt?: string;
  is_featured?: number | boolean;
  isFeatured?: boolean;
  is_trending?: number | boolean;
  isTrending?: boolean;
  stock?: number;
  chapter_count?: number;
  chapterCount?: number;
}

export interface BookFilters {
  category?: string;
  type?: string;
  search?: string;
  storeId?: string | number;
  page?: number;
  limit?: number;
}

/** Normalize snake_case DB rows to camelCase for UI compatibility */
export function normalizeBook(b: Book): Book {
  return {
    ...b,
    id: String(b.id),
    coverImage: b.cover_image ?? b.coverImage ?? "",
    storeName: b.store_name ?? b.storeName ?? "",
    storeId: String(b.store_id ?? b.storeId ?? ""),
    reviewCount: b.review_count ?? b.reviewCount ?? 0,
    publishedAt: b.published_at ?? b.publishedAt ?? "",
    isFeatured: !!(b.is_featured ?? b.isFeatured),
    isTrending: !!(b.is_trending ?? b.isTrending),
    tags: Array.isArray(b.tags)
      ? b.tags
      : typeof b.tags === "string"
        ? (() => { try { return JSON.parse(b.tags as string); } catch { return []; } })()
        : [],
  };
}

export async function getBooks(filters: BookFilters = {}) {
  const { data } = await api.get("/books", { params: filters });
  return {
    data: (data.data as Book[]).map(normalizeBook),
    pagination: data.pagination,
  };
}

export async function getBookById(id: string) {
  const { data } = await api.get(`/books/${id}`);
  return normalizeBook(data.data as Book);
}

export async function createBook(bookData: Partial<Book>) {
  const { data } = await api.post("/books", bookData);
  return normalizeBook(data.data as Book);
}

export async function updateBook(id: string, bookData: Partial<Book>) {
  const { data } = await api.patch(`/books/${id}`, bookData);
  return normalizeBook(data.data as Book);
}

export async function deleteBook(id: string) {
  const { data } = await api.delete(`/books/${id}`);
  return data;
}
