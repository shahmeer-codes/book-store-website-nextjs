"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, ShoppingCart, BookOpen, Menu, X, Sparkles, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useRouter } from "next/navigation";

const navLinks = [
  { href: "/books", label: "Books" },
  { href: "/stores", label: "Stores" },
];

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { user, logout, loading: authLoading } = useAuth();
  const isSignedIn = !!user;
  const { cartCount, setIsCartOpen } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setIsMenuOpen(false); }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled
            ? "bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-sm shadow-black/[0.03]"
            : "bg-transparent"
        )}
      >
        <nav className="container mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mr-2 shrink-0 group">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/10 group-hover:scale-105 transition-all duration-200">
                <BookOpen className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg hidden sm:block tracking-tight">
                <span className="text-primary">Book</span>
                <span className="text-foreground">Vault</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(link => {
              const isActive = pathname === link.href || pathname?.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200",
                    isActive
                      ? "text-foreground bg-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
              <Input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search resources..."
                className="pl-10 pr-12 bg-muted/30 border-muted-foreground/10 hover:border-muted-foreground/20 focus-visible:bg-background focus-visible:border-primary/50 h-10 text-sm rounded-xl transition-all"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden lg:inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground/70">
                ⌘K
              </kbd>
            </div>
          </form>

          <div className="flex-1 md:hidden" />

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            {/* Notifications */}
            {isSignedIn && <NotificationDropdown />}

            {/* Cart */}
            <Button variant="ghost" size="icon" onClick={() => setIsCartOpen(true)} className="relative shrink-0 h-10 w-10 hover:bg-accent/80 transition-all rounded-xl">
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm animate-in zoom-in">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Button>

            {/* Auth */}
            {authLoading ? (
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse shrink-0 ml-1" />
            ) : isSignedIn ? (
              <div className="flex items-center gap-1.5 ml-1">
                <Link href="/dashboard" className="hidden sm:block">
                  <Button variant="ghost" size="sm" className="gap-1.5 h-9">
                    <Sparkles className="w-3.5 h-3.5" /> Dashboard
                  </Button>
                </Link>

                {pathname !== "/" && (
                  <div className="hidden sm:flex items-center ml-1 mr-1">
                    <ThemeToggle className="scale-75" />
                  </div>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative w-9 h-9 rounded-xl overflow-hidden hover:ring-2 hover:ring-primary/20 transition-all outline-none ml-2">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user?.avatar_url} />
                        <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                          {user?.name?.[0].toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
                    <DropdownMenuLabel className="font-normal p-2">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-semibold leading-none">{user?.name}</p>
                        <p className="text-xs leading-none text-muted-foreground truncate">{user?.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                      <Link href="/dashboard" className="w-full flex items-center">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                      <Link href="/dashboard/settings" className="w-full flex items-center">
                        <User className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => logout()} 
                      className="rounded-lg cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                {pathname !== "/" && (
                  <div className="hidden sm:flex items-center mr-1">
                    <ThemeToggle className="scale-75" />
                  </div>
                )}
                <Button variant="ghost" size="sm" className="hidden sm:flex h-10 font-medium px-4 hover:bg-accent rounded-xl transition-all" asChild>
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button variant="default" size="sm" className="h-10 font-semibold px-5 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]" asChild>
                  <Link href="/signup">Get Started</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button variant="ghost" size="icon" className="md:hidden h-9 w-9" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden" onClick={() => setIsMenuOpen(false)} />
      )}

      {/* Mobile Menu Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-72 z-50 bg-background border-l border-border shadow-2xl",
          "flex flex-col transition-transform duration-300 ease-out md:hidden",
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="font-display font-bold text-sm">Menu</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsMenuOpen(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {pathname !== "/" && (
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Appearance</span>
            <ThemeToggle className="scale-90" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search books..." className="pl-9 h-9" />
            </div>
          </form>

          {navLinks.map(link => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={cn(
                  "flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          {isSignedIn && (
            <Link
              href="/dashboard"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-accent transition-colors"
            >
              <Sparkles className="w-4 h-4" /> Dashboard
            </Link>
          )}
        </div>
      </div>

      <CartDrawer />
    </>
  );
}
