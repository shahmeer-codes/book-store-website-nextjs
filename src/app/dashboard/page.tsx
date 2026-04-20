"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookCard } from "@/components/books/BookCard";
import { EmptyState } from "@/components/ui/empty-state";
import { getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";
import api from "@/services/api";
import { BookOpen, Heart, Store, Plus, TrendingUp, ShoppingCart, ArrowRight, Sparkles, Search } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuth();
  const { wishlist } = useWishlist();
  const [trendingBooks, setTrendingBooks] = useState<Book[]>([]);
  const [myBooksCount, setMyBooksCount] = useState<number | null>(null);
  const [hasStore, setHasStore] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [booksRes, myStoreRes] = await Promise.all([
        getBooks({ limit: 4 }),
        api.get("/stores/my").catch(() => ({ data: { data: null } })),
      ]);
      setTrendingBooks(Array.isArray(booksRes?.data) ? booksRes.data.slice(0, 4) : []);
      setHasStore(!!myStoreRes?.data?.data);

      // Get books from user's store if they have one
      const storeData = myStoreRes?.data?.data;
      if (storeData) {
        const storeId = storeData.id;
        const myBooks = await getBooks({ storeId, limit: 1 });
        setMyBooksCount(myBooks?.pagination?.total ?? 0);
      } else {
        setMyBooksCount(0);
      }
    } catch (err) {
      console.error("Dashboard load error", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const quickStats = [
    { label: "My Books", value: myBooksCount !== null ? String(myBooksCount) : "—", icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Wishlist", value: String(wishlist?.length || 0), icon: Heart, color: "text-rose-500", bg: "bg-rose-500/10" },
    { label: "My Store", value: hasStore === null ? "—" : hasStore ? "Active" : "None", icon: Store, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Orders", value: "—", icon: ShoppingCart, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="space-y-8 animate-fade-in mt-10">
      {/* Welcome Banner */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-background border border-border/40 p-10 md:p-14 shadow-xl shadow-primary/5">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-widest mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Synchronized Account
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
              {user?.name ? `Elite Access, ${user.name.split(" ")[0]}` : "Platform Controller"}
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl font-medium leading-relaxed">
              Your literary operations are running smoothly. Review your volumes, manage orders, or list new publications in your marketplace.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <Button size="lg" className="h-14 px-10 rounded-2xl gap-3 font-bold text-sm bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]" asChild>
              <Link href="/dashboard/create-book"><Plus className="w-5 h-5" /> New Publication</Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-10 rounded-2xl font-bold bg-background border-border/60 hover:bg-muted transition-all" asChild>
              <Link href="/dashboard/my-store">Manage Store</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map(({ label, value, icon: Icon, color, bg }, idx) => (
          <Card key={label} className="border-border/40 bg-muted/5 pt-5 rounded-[2rem] overflow-hidden group hover:scale-[1.02] transition-all duration-300 shadow-sm hover:shadow-lg animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", bg)}>
                  <Icon className={cn("w-7 h-7", color)} />
                </div>
                {loading && label !== "Wishlist" ? (
                  <Skeleton className="h-8 w-12 rounded-lg" />
                ) : (
                  <p className="text-3xl font-extrabold tracking-tight">{value}</p>
                )}
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">{label}</p>
                <div className="w-8 h-1 bg-primary/20 rounded-full mt-2 group-hover:w-16 transition-all duration-300" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Marketplace */}
      <div>
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/40">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <h2 className="text-xl font-extrabold tracking-tight uppercase tracking-widest text-muted-foreground text-sm">Marketplace Feed</h2>
          </div>
          <Button variant="ghost" size="sm" asChild className="text-[10px] font-extrabold uppercase tracking-widest gap-2 hover:bg-muted rounded-xl px-4">
            <Link href="/books">Global Catalog <ArrowRight className="w-3.5 h-3.5" /></Link>
          </Button>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="aspect-[2/3] rounded-2xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : Array.isArray(trendingBooks) && trendingBooks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trendingBooks.map(b => b?.id ? <BookCard key={b.id} book={b as never} /> : null)}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No books yet"
            description="Start by adding your first book to the marketplace."
            actionLabel="Add a Book"
            actionHref="/dashboard/create-book"
          />
        )}
      </div>

      {/* Quick Actions */}
      <Card className="border-border/40 bg-muted/5 rounded-[2.5rem] overflow-hidden shadow-sm">
        <CardHeader className="px-8 pt-8">
          <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground/60">Operational Shortcuts</CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "New Listing", href: "/dashboard/create-book", icon: Plus, color: "bg-blue-500/10", textColor: "text-blue-500" },
              { label: "Wishlist Index", href: "/dashboard/wishlist", icon: Heart, color: "bg-rose-500/10", textColor: "text-rose-500" },
              { label: "Dealer Panel", href: "/dashboard/my-store", icon: Store, color: "bg-amber-500/10", textColor: "text-amber-500" },
            ].map(({ label, href, icon: Icon, color, textColor }) => (
              <Link key={href} href={href}>
                <div className="flex items-center gap-4 p-5 rounded-2xl bg-background border border-border/60 hover:border-primary/20 hover:bg-muted/50 transition-all duration-300 group cursor-pointer shadow-sm">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm", color)}>
                    <Icon className={cn("w-6 h-6", textColor)} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
