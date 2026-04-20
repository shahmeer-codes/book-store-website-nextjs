"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Heart,
  Store,
  Plus,
  Settings,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  BookMarked,
  Sparkles,
  Menu,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/my-books", label: "My Books", icon: BookMarked },
  { href: "/dashboard/my-store", label: "My Store", icon: Store },
  { href: "/dashboard/cart", label: "Cart", icon: ShoppingCart },
  { href: "/dashboard/create-book", label: "Add Book", icon: Plus },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <>
      {/* User */}
      {!collapsed && (
        <div className="p-6 border-b border-border/40 ">
          <div className="flex items-center gap-4">
            <Avatar className="h-11 w-11 rounded-2xl border border-border/60">
              <AvatarImage src={user?.avatar_url} />
              <AvatarFallback className="text-xs font-bold">
                {user?.name ? user.name[0].toUpperCase() : "U"}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase">
                Subscriber
              </p>
              <p className="text-sm font-bold truncate">
                {user?.name || "Member"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase transition",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-4 h-4" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Admin */}
      {!collapsed && (
        <div className="p-4 border-t border-border/40">
          <Link href="/admin">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground hover:text-primary">
              <Sparkles className="w-4 h-4" />
              Global Controller
            </div>
          </Link>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <Navbar />

      {/* Layout wrapper */}
      <div className="flex">
        {/* Mobile overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <aside
          className={cn(
            "fixed top-16 left-0 z-50 w-60 h-[calc(100vh-4rem)] bg-card border-r flex flex-col transition-transform lg:hidden",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <SidebarContent />
        </aside>

        {/* Desktop Sidebar */}
        <aside
          className={cn(
            "hidden lg:flex fixed top-16 left-0 h-[calc(100vh-4rem)] bg-card border-r flex-col transition-all z-30",
            collapsed ? "w-16" : "w-60"
          )}
        >
          <SidebarContent />

          {/* Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-1/2 w-6 h-6 bg-background border rounded-full flex items-center justify-center"
          >
            {collapsed ? (
              <ChevronRight className="w-3 h-3" />
            ) : (
              <ChevronLeft className="w-3 h-3" />
            )}
          </button>
        </aside>

        {/* Main Content */}
        <main
          className={cn(
            "flex-1 min-h-screen transition-all",
            collapsed ? "lg:ml-16" : "lg:ml-60"
          )}
        >
          {/* Mobile top bar */}
          <div className="lg:hidden sticky top-16 z-10 h-12 border-b bg-background flex items-center px-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-4 h-4" />
            </Button>
            <span className="ml-2 text-sm font-medium">Dashboard</span>
          </div>

          {/* Page content */}
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}