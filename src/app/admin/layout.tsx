"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Store, BookOpen, FileText, ShieldCheck,
  ChevronLeft, ChevronRight, Sparkles, Settings, BarChart2, Menu
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/admin", label: "Analytics", icon: BarChart2 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/stores", label: "Stores", icon: Store },
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/ebooks", label: "eBooks", icon: FileText },
  { href: "/admin/content", label: "Content Queue", icon: ShieldCheck },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex bg-background">
      {/* Admin Sidebar */}
      <aside className={cn(
        "sticky top-0 left-0 h-screen border-r border-border bg-card flex flex-col transition-all duration-300 shrink-0",
        collapsed ? "w-16" : "w-56"
      )}>
        {/* Brand */}
        <div className={cn("flex items-center gap-2.5 h-16 border-b border-border px-4 shrink-0", collapsed && "justify-center px-0")}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="font-display font-bold text-sm leading-none">BookVault</p>
              <Badge variant="brand" className="text-[9px] px-1.5 py-0 mt-0.5">Admin</Badge>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {adminNav.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link key={href} href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
                title={collapsed ? label : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && label}
              </Link>
            );
          })}
        </nav>

        {/* Back to site */}
        {!collapsed && (
          <div className="p-3 border-t border-border space-y-1">
            <Link href="/dashboard">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
              </div>
            </Link>
            <Link href="/">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                <Settings className="w-3.5 h-3.5" /> Back to Site
              </div>
            </Link>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full border border-border bg-background flex items-center justify-center shadow-sm hover:bg-accent transition-colors"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 min-h-screen flex flex-col">
        <div className="sticky top-0 z-10 h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center px-6 gap-4">
          <h1 className="font-display font-semibold text-base">Admin Panel</h1>
          <Badge variant="destructive" className="text-xs">Staff Only</Badge>
        </div>
        <div className="flex-1 p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
