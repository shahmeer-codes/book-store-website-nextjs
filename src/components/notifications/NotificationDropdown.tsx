"use client";
import React from "react";
import { Bell, Check, CheckCheck, X, BookOpen, Store, Heart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useNotifications } from "@/context/NotificationContext";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "@/utils/formatDate";

const typeIcons: Record<string, React.ReactNode> = {
  wishlist: <Heart className="w-3.5 h-3.5 text-rose-400" />,
  new_book: <BookOpen className="w-3.5 h-3.5 text-blue-400" />,
  store_update: <Store className="w-3.5 h-3.5 text-emerald-400" />,
  admin: <Zap className="w-3.5 h-3.5 text-amber-400" />,
  sale: <Zap className="w-3.5 h-3.5 text-brand-400" />,
};

export function NotificationDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, dismissNotification } = useNotifications();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-[10px] font-bold text-white animate-pulse-dot">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0 rounded-xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <DropdownMenuLabel className="p-0 text-sm font-semibold">Notifications</DropdownMenuLabel>
            {unreadCount > 0 && (
              <Badge variant="brand" className="h-5 px-1.5 text-[10px]">{unreadCount}</Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
            >
              <CheckCheck className="w-3 h-3" /> All read
            </Button>
          )}
        </div>
        <ScrollArea className="max-h-[360px]">
          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-muted/80 flex items-center justify-center mx-auto mb-3">
                <Bell className="w-6 h-6 text-muted-foreground/30" />
              </div>
              <p className="text-sm font-medium text-muted-foreground mb-0.5">No notifications</p>
              <p className="text-xs text-muted-foreground/60">You&apos;re all caught up!</p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => markAsRead(String(n.id))}
                  className={cn(
                    "flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-accent/50 group",
                    !n.isRead && "bg-accent/20"
                  )}
                >
                  <div
                    className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                      !n.isRead ? "bg-brand-500/15" : "bg-muted"
                    )}
                  >
                    {typeIcons["new_book"]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-xs font-semibold truncate", !n.isRead && "text-foreground")}>Notification</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground/50 mt-1">{formatDistanceToNow(n.createdAt ?? n.created_at ?? "")}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    {!n.isRead && <Check className="w-3.5 h-3.5 text-muted-foreground" />}
                    <button
                      onClick={e => { e.stopPropagation(); dismissNotification(String(n.id)); }}
                      className="p-0.5 rounded hover:bg-destructive/10 transition-colors"
                    >
                      <X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive transition-colors" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="border-t border-border p-2">
          <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground">
            View all notifications
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
