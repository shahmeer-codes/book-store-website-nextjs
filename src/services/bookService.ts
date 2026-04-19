import api from "./api";
import { mockBooks, getBookById } from "@/utils/mockData";
import type { Book } from "@/utils/mockData";

// ── GET books (mock) ────────────────────────────────────────────────────────
export async function getBooks(params?: { category?: string; type?: string; search?: string; storeId?: string }) {
  // TODO: replace with → await api.get("/books", { params })
  let books = [...mockBooks];
  if (params?.category) books = books.filter(b => b.category === params.category);
  if (params?.type) books = books.filter(b => b.type === params.type);
  if (params?.storeId) books = books.filter(b => b.storeId === params.storeId);
  if (params?.search) {
    const q = params.search.toLowerCase();
    books = books.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
  }
  return { data: books };
}

export async function getBookByIdService(id: string) {
  // TODO: replace with → await api.get(`/books/${id}`)
  return { data: getBookById(id) };
}

export async function createBook(bookData: Partial<Book>) {
  return await api.post("/books", bookData);
}

export async function updateBook(id: string, bookData: Partial<Book>) {
  return await api.put(`/books/${id}`, bookData);
}

export async function deleteBook(id: string) {
  return await api.delete(`/books/${id}`);
}
