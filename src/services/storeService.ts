import api from "./api";

// ── Real DB schema ─────────────────────────────────────────────────────────
// stores(id, owner_id, name, description, logo, banner, is_verified, tags, created_at)

export interface Store {
  // DB columns
  id: number | string;
  owner_id?: number | string;
  name?: string;
  description?: string;
  logo?: string;
  banner?: string;
  is_verified?: boolean;
  tags?: string[] | string;
  created_at?: string;

  // Joins
  owner_name?: string;
  book_count?: number;
  rating?: number;

  // UI aliases / backward compatibility
  store_name?: string;  // mapped from name
  logo_url?: string;    // mapped from logo
  isVerified?: boolean; // mapped from is_verified
  bookCount?: number;   // mapped from book_count
}

export function normalizeStore(s: any): Store {
  return {
    ...s,
    id: String(s.id),
    name: s.name ?? s.store_name ?? "",
    logo: s.logo ?? s.logo_url ?? "",
    owner_id: s.owner_id ?? s.user_id,
    
    // Normalize properties for UI
    store_name: s.name ?? s.store_name ?? "",
    logo_url: s.logo ?? s.logo_url ?? "",
    isVerified: !!(s.is_verified ?? s.isVerified),
    tags: typeof s.tags === 'string' ? JSON.parse(s.tags) : (s.tags ?? []),
    
    bookCount: s.book_count ?? s.bookCount ?? 0,
    rating: s.rating ?? 5.0,
  };
}

export async function getStores(params?: { search?: string; page?: number; limit?: number }) {
  const { data } = await api.get("/stores", { params });
  return (data.data as any[]).map(normalizeStore);
}

export async function getStoreById(id: string) {
  const { data } = await api.get(`/stores/${id}`);
  return normalizeStore(data.data);
}

export async function getMyStore() {
  const { data } = await api.get("/stores/my");
  return data.data ? normalizeStore(data.data) : null;
}

export async function createStore(storeData: {
  name: string;
  description?: string;
  logo_url?: string;
}) {
  const { data } = await api.post("/stores", storeData);
  return normalizeStore(data.data);
}

export async function updateStore(id: string, storeData: { name?: string; description?: string; logo_url?: string }) {
  const { data } = await api.patch(`/stores/${id}`, storeData);
  return normalizeStore(data.data);
}

export async function deleteStore(id: string) {
  const { data } = await api.delete(`/stores/${id}`);
  return data;
}
