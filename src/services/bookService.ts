import api from "./api";

// books(id, store_id, title, description, price, rating, cover_image, type, created_at)
// Joined on stores table → store_name

export interface Book {
  id: number | string;
  store_id?: number | string;
  title: string;
  description?: string;
  price: number;
  rating?: number;
  cover_image?: string;
  type: "physical";
  created_at?: string;

  store_name?: string;

  // UI normalized fields
  coverImage?: string;
  storeId?: string;
  storeName?: string;
  reviewCount?: number;
  isTrending?: boolean;
  isFeatured?: boolean;
  category?: string;
  author?: string;
  tags?: string[];
}

export interface BookFilters {
  search?: string;
  storeId?: string | number;
  minRating?: number;           // filter books with rating >= this value
  sortBy?: "newest" | "rating" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
}

/** Normalize raw DB row → camelCase for UI */
export function normalizeBook(b: any): Book {
  return {
    ...b,
    id: String(b.id),
    // Standardised backend fields
    store_id: b.store_id ?? b.storeId,
    store_name: b.store_name ?? b.storeName ?? b.name,
    cover_image: b.cover_image ?? b.coverImage,
    
    // UI Aliases (backward compatibility)
    storeId: String(b.store_id ?? b.storeId ?? ""),
    storeName: b.store_name ?? b.storeName ?? b.name ?? "",
    coverImage: b.cover_image ?? b.coverImage ?? "",
    
    reviewCount: b.review_count ?? b.reviewCount ?? 0,
    isFeatured: false,
    isTrending: false,
    category: b.category || "General",
    author: b.author ?? "Anonymous",
    tags: Array.isArray(b.tags) ? b.tags : [],
    type: "physical"
  };
}

export async function getBooks(filters: BookFilters = {}) {
  const { data } = await api.get("/books", { params: filters });
  return {
    data: (data.data as any[]).map(normalizeBook),
    pagination: data.pagination,
  };
}

export async function getBookById(id: string) {
  const { data } = await api.get(`/books/${id}`);
  return normalizeBook(data.data);
}

export async function createBook(bookData: {
  title: string;
  description?: string;
  price?: number;
  cover_image?: string;
}) {
  const { data } = await api.post("/books", { ...bookData, type: "physical" });
  return normalizeBook(data.data);
}

export async function updateBook(id: string, bookData: Partial<Book>) {
  const { data } = await api.patch(`/books/${id}`, bookData);
  return normalizeBook(data.data);
}

export async function deleteBook(id: string) {
  const { data } = await api.delete(`/books/${id}`);
  return data;
}
