import api from "./api";

export interface Notification {
  id: number;
  type: "wishlist" | "new_book" | "store_update" | "admin" | "sale";
  title: string;
  message: string;
  is_read: number;
  isRead?: boolean;
  book_id?: number;
  store_id?: number;
  created_at: string;
  createdAt?: string;
}

export function normalizeNotification(n: Notification): Notification & { isRead: boolean; createdAt: string } {
  return {
    ...n,
    isRead: !!(n.is_read ?? n.isRead),
    createdAt: n.created_at ?? n.createdAt ?? "",
  };
}

export async function getNotifications() {
  const { data } = await api.get("/notifications");
  return (data.data as Notification[]).map(normalizeNotification);
}

export async function markAllRead() {
  const { data } = await api.patch("/notifications/read");
  return data;
}

export async function markRead(id: number | string) {
  const { data } = await api.patch(`/notifications/read?id=${id}`);
  return data;
}
