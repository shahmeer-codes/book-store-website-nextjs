"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getNotifications,
  markAllRead as apiMarkAllRead,
  markRead as apiMarkRead,
  normalizeNotification,
  type Notification,
} from "@/services/notificationService";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (n: Omit<Notification, "id" | "created_at" | "is_read">) => void;
  dismissNotification: (id: string) => void;
  loading: boolean;
  refetch: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const isSignedIn = !!user;
  const isLoaded = !authLoading;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!isSignedIn) { setNotifications([]); return; }
    try {
      setLoading(true);
      const items = await getNotifications();
      setNotifications(items);
    } catch {
      // Not logged in or no notifications — silent
    } finally {
      setLoading(false);
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (isLoaded) fetchNotifications();
  }, [isLoaded, fetchNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead && !n.is_read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => String(n.id) === id ? normalizeNotification({ ...n, is_read: 1 }) : n)
    );
    apiMarkRead(id).catch(() => {});
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => normalizeNotification({ ...n, is_read: 1 })));
    apiMarkAllRead().catch(() => {});
  };

  const addNotification = (n: Omit<Notification, "id" | "created_at" | "is_read">) => {
    const newNotif: Notification = {
      ...n,
      id: Date.now(),
      created_at: new Date().toISOString(),
      is_read: 0,
    };
    setNotifications(prev => [normalizeNotification(newNotif), ...prev]);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => String(n.id) !== id));
  };

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, markAsRead, markAllAsRead,
      addNotification, dismissNotification, loading, refetch: fetchNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
