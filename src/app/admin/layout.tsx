"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Store, BookOpen, ShieldCheck,
  ChevronLeft, ChevronRight, BarChart2, Menu, Loader2, LogOut, Settings
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";

const adminNav = [
  { href: "/admin", label: "Analytics", icon: BarChart2 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/stores", label: "Stores", icon: Store },
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/content", label: "Content Queue", icon: ShieldCheck },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await axios.post("/api/admin/logout");
      toast.success("Signed out successfully");
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      toast.error("Logout failed");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div className={cn("flex items-center gap-2.5 h-16 border-b border-border/60 px-4 shrink-0", collapsed && "justify-center px-0")}>
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
          <BookOpen className="w-5 h-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="ml-1">
            <p className="font-bold text-sm leading-none tracking-tight">Vault Admin</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Internal</span>
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {adminNav.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 relative group",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/80"
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className={cn("w-4 h-4 shrink-0 transition-transform duration-200", !isActive && "group-hover:scale-110")} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && !isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom links */}
      {!collapsed && (
        <div className="p-4 border-t border-border/60 space-y-1">
          <Link href="/dashboard">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-200">
              <LayoutDashboard className="w-3.5 h-3.5" /> Platform Dashboard
            </div>
          </Link>
          <Link href="/">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-200">
              <Settings className="w-3.5 h-3.5" /> View Public Site
            </div>
          </Link>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-all duration-200 mt-2 disabled:opacity-50"
          >
            {isLoggingOut ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LogOut className="w-3.5 h-3.5" />
            )}
            Sign Out
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-60 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 left-0 h-screen border-r border-border bg-card flex flex-col transition-all duration-300 shrink-0 relative hidden lg:flex",
          collapsed ? "w-16" : "w-56"
        )}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full border border-border bg-background flex items-center justify-center shadow-sm hover:bg-accent transition-colors"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen flex flex-col min-w-0 bg-muted/20">
        <div className="sticky top-0 z-10 h-16 border-b border-border/60 bg-background/80 backdrop-blur-xl flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10 rounded-xl" onClick={() => setMobileOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-sm tracking-tight">Platform Administration</h1>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Control Center</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle className="scale-90" />
            <div className="h-8 w-px bg-border/60 mx-1 hidden sm:block" />
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="hidden sm:flex text-[10px] font-bold border-primary/20 text-primary bg-primary/5 px-2.5 py-0.5">Admin v2.0</Badge>
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-primary" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 p-4 sm:p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
