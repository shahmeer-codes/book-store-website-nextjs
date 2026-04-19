import api from "./api";

export interface Store {
  id: number | string;
  owner_id?: number;
  name: string;
  description: string;
  logo: string;
  banner: string;
  is_verified?: number | boolean;
  isVerified?: boolean;
  tags: string[] | string;
  created_at?: string;
  createdAt?: string;
  owner_name?: string;
  book_count?: number;
  bookCount?: number;
  ebook_count?: number;
  ebookCount?: number;
}

export function normalizeStore(s: Store): Store & { id: string; isVerified: boolean; tags: string[]; bookCount: number; ebookCount: number } {
  return {
    ...s,
    id: String(s.id),
    isVerified: !!(s.is_verified ?? s.isVerified),
    bookCount: s.book_count ?? s.bookCount ?? 0,
    ebookCount: s.ebook_count ?? s.ebookCount ?? 0,
    createdAt: s.created_at ?? s.createdAt ?? "",
    tags: Array.isArray(s.tags)
      ? s.tags
      : typeof s.tags === "string"
        ? (() => { try { return JSON.parse(s.tags as string); } catch { return []; } })()
        : [],
  };
}

export async function getStores(params?: { search?: string; page?: number; limit?: number }) {
  const { data } = await api.get("/stores", { params });
  return (data.data as Store[]).map(normalizeStore);
}

export async function getStoreById(id: string) {
  const { data } = await api.get(`/stores/${id}`);
  return normalizeStore(data.data as Store);
}

export async function getMyStore() {
  const { data } = await api.get("/stores/my");
  return data.data ? normalizeStore(data.data as Store) : null;
}

export async function createStore(storeData: { name: string; description?: string; logo?: string; banner?: string; tags?: string[] }) {
  const { data } = await api.post("/stores", storeData);
  return normalizeStore(data.data as Store);
}

export async function updateStore(id: string, storeData: Partial<Store>) {
  const { data } = await api.patch(`/stores/${id}`, storeData);
  return normalizeStore(data.data as Store);
}

export async function deleteStore(id: string) {
  const { data } = await api.delete(`/stores/${id}`);
  return data;
}
