import api from "./api";
import { normalizeBook } from "./bookService";

export interface WishlistItem {
  id: number;
  book_id: number;
  created_at: string;
  title: string;
  author: string;
  description: string;
  price: number;
  cover_image: string;
  type: "physical" | "ebook";
  category: string;
  rating: number;
  review_count: number;
  store_id: number;
  store_name: string;
  tags: string;
}

export async function getWishlist() {
  const { data } = await api.get("/wishlist");
  return (data.data as WishlistItem[]).map(item => ({
    wishlistId: item.id,
    ...normalizeBook(item as Parameters<typeof normalizeBook>[0]),
  }));
}

export async function addToWishlist(bookId: string | number) {
  const { data } = await api.post("/wishlist", { bookId });
  return data.data as { id: number; bookId: string | number };
}

export async function removeFromWishlist(wishlistId: string | number) {
  const { data } = await api.delete(`/wishlist/${wishlistId}`);
  return data;
}
