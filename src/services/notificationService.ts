import api from "./api";

// ── Real DB schema ─────────────────────────────────────────────────────────
// notifications(id, user_id, message, is_read, created_at)
// There is NO: type, title, book_id, store_id — those were phantom fields.

export interface Notification {
  id: number;
  user_id?: number;
  message: string;
  is_read: number | boolean; // MySQL BOOLEAN is returned as 0/1
  created_at: string;
  // Normalised aliases
  isRead?: boolean;
  createdAt?: string;
}

/** Normalize raw DB row → consistent shape for UI */
export function normalizeNotification(
  n: Notification
): Notification & { isRead: boolean; createdAt: string } {
  return {
    ...n,
    isRead: !!(n.is_read ?? (n as { isRead?: boolean }).isRead),
    createdAt: n.created_at ?? (n as { createdAt?: string }).createdAt ?? "",
  };
}

/** GET /api/notifications — authenticated user's notifications (last 50) */
export async function getNotifications(): Promise<
  ReturnType<typeof normalizeNotification>[]
> {
  const { data } = await api.get("/notifications");
  return (data.data as Notification[]).map(normalizeNotification);
}

/** PATCH /api/notifications/read — mark ALL notifications as read */
export async function markAllRead() {
  const { data } = await api.patch("/notifications/read");
  return data;
}

/** PATCH /api/notifications/read?id=<id> — mark a SINGLE notification as read */
export async function markRead(id: number | string) {
  const { data } = await api.patch(`/notifications/read?id=${id}`);
  return data;
}

/**
 * POST /api/notifications — send a notification.
 * Admin: can set userId to target any DB user.
 * Regular user: message is sent to themselves (userId ignored).
 */
export async function sendNotification(message: string, targetDbUserId?: number) {
  const { data } = await api.post("/notifications", {
    message,
    ...(targetDbUserId !== undefined && { userId: targetDbUserId }),
  });
  return data.data as Notification;
}

