"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Store, Users, TrendingUp, Sparkles, Zap, Shield, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { StoreCard } from "@/components/stores/StoreCard";
import { getBooks } from "@/services/bookService";
import { getStores } from "@/services/storeService";
import type { Book } from "@/services/bookService";

const stats = [
  { label: "Books Available", value: "38K+", icon: BookOpen },
  { label: "Active Stores", value: "420+", icon: Store },
  { label: "Happy Readers", value: "128K+", icon: Users },
  { label: "Global Reach", value: "24/7", icon: Sparkles },
];

const features = [
  { icon: BookOpen, title: "Curated Catalog", desc: "Access thousands of hand-picked physical books from top sellers worldwide.", color: "text-sky-500", bg: "bg-sky-500/10" },
  { icon: Store, title: "Global Marketplace", desc: "Shop from hundreds of independent bookstores with unique curated collections.", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { icon: Zap, title: "Instant Tracking", desc: "Buy physical books with real-time tracking and seamless purchase flow.", color: "text-amber-500", bg: "bg-amber-500/10" },
  { icon: Shield, title: "Verified Sellers", desc: "Every store is verified. Every transaction is secure. Your journey is safe.", color: "text-sky-600", bg: "bg-sky-600/10" },
];

function SectionSkeleton({ cols = 4, count = 4 }: { cols?: number; count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[2/3] rounded-2xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  badge,
  badgeVariant,
  title,
  actionLabel,
  actionHref,
}: {
  icon: React.ElementType;
  badge: string;
  badgeVariant?: "brand" | "success" | "info";
  title: string;
  actionLabel: string;
  actionHref: string;
}) {
  const colorMap = {
    brand: "text-primary",
    success: "text-emerald-500",
    info: "text-sky-500",
  };
  return (
    <div className="flex items-end justify-between mb-10">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Icon className={`w-4 h-4 ${colorMap[badgeVariant || "brand"]}`} />
          <Badge variant="outline" className={`${colorMap[badgeVariant || "brand"]} bg-transparent border-current/20 font-semibold px-3 py-0.5 text-[11px] tracking-wide uppercase`}>{badge}</Badge>
        </div>
        <h2 className="font-bold text-3xl md:text-4xl tracking-tight text-foreground">{title}</h2>
      </div>
      <Button variant="ghost" asChild className="hidden md:flex gap-1.5 text-primary hover:text-primary hover:bg-primary/10 rounded-xl px-5">
        <Link href={actionHref}>{actionLabel} <ArrowRight className="w-4 h-4" /></Link>
      </Button>
    </div>
  );
}

export default function HomePage() {
  const [trending, setTrending] = useState<Book[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [trendRes, storeRes] = await Promise.all([
        getBooks({ limit: 5, sortBy: "rating" }),
        getStores({ limit: 4 }),
      ]);
      setTrending(trendRes.data);
      setStores(storeRes);
    } catch (err) {
      console.error("Home load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-grid opacity-10" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        
        <div className="container mx-auto px-4 sm:px-6 py-20 text-center relative z-10">
          <Badge variant="outline" className="mb-8 px-4 py-1 text-xs gap-2 animate-fade-in border-primary/20 text-primary bg-primary/5 rounded-full">
            <Sparkles className="w-3 h-3" /> Modern marketplace for book lovers
          </Badge>

          <h1 className="font-bold text-5xl md:text-7xl lg:text-8xl mb-8 text-foreground tracking-tight leading-[0.95] animate-fade-in max-w-4xl mx-auto">
            Discover your next
            <br />
            <span className="text-primary italic">great story</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in">
            A minimalist marketplace for independent booksellers and readers. 
            Access thousands of quality physical books in one clean interface.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
            <Button size="xl" asChild className="gap-2 rounded-2xl px-10 shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all">
              <Link href="/books">Explore Marketplace <ArrowRight className="w-5 h-5" /></Link>
            </Button>
            <Button variant="outline" size="xl" asChild className="rounded-2xl px-10 border-border hover:bg-accent gap-2 transition-all">
              <Link href="/stores"><Store className="w-5 h-5" /> Browse Stores</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-4xl mx-auto">
            {stats.map(({ label, value, icon: Icon }, idx) => (
              <div
                key={label}
                className="bg-card/50 border border-border/50 rounded-2xl p-5 text-center animate-fade-in"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <Icon className="w-5 h-5 text-primary/60 mx-auto mb-3" />
                <div className="font-bold text-2xl text-foreground mb-1">{value}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending Books ───────────────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 section-spacing">
        <SectionHeader
          icon={TrendingUp}
          badge="Hot Right Now"
          badgeVariant="brand"
          title="Trending Books"
          actionLabel="View All"
          actionHref="/books"
        />

        {loading ? (
          <SectionSkeleton count={5} cols={5} />
        ) : trending.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {trending.map(book => <BookCard key={book.id} book={book as any} />)}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No trending books"
            description="The trending section is empty. Be the first to add a book!"
            actionLabel="Go to Dashboard"
            actionHref="/dashboard"
          />
        )}
      </section>

      {/* ── Featured Stores ───────────────────────────────────────────── */}
      <section className="container mx-auto px-4 sm:px-6 section-spacing bg-muted/20 pb-20 pt-10">
        <SectionHeader
          icon={Store}
          badge="Top Sellers"
          badgeVariant="info"
          title="Featured Stores"
          actionLabel="All Stores"
          actionHref="/stores"
        />

        {loading ? (
          <SectionSkeleton count={4} cols={4} />
        ) : stores.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stores.map(store => <StoreCard key={store.id} store={store} />)}
          </div>
        ) : (
          <EmptyState
            icon={Store}
            title="No stores yet"
            description="Independent stores will appear here soon."
            actionLabel="Open Your Store"
            actionHref="/dashboard/my-store"
          />
        )}
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────── */}
      <section className="pb-32 pt-16">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="relative rounded-[2.5rem] overflow-hidden bg-foreground p-12 md:p-20 text-center">
            <div className="absolute inset-0 bg-grid opacity-[0.05] invert" />
            <div className="relative z-10">
              <Badge className="bg-primary/20 text-primary border-transparent mb-6 px-4 py-1 rounded-full text-xs">Start Selling</Badge>
              <h2 className="font-bold text-4xl md:text-6xl text-background mb-6 tracking-tight max-w-3xl mx-auto">
                Join our community of independent bookstores
              </h2>
              <p className="text-muted-foreground text-lg max-w-lg mx-auto mb-12 leading-relaxed">
                Reach thousands of readers and build your business on the most modern book marketplace.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="xl" className="bg-background text-foreground hover:bg-background/90 font-bold px-10 rounded-2xl" asChild>
                  <Link href="/dashboard/my-store">Open Your Store <ArrowRight className="w-5 h-5" /></Link>
                </Button>
                <Button size="xl" variant="outline" className="border-muted-foreground/30 text-background hover:bg-white/5 px-10 rounded-2xl" asChild>
                  <Link href="/books">Browse Catalog</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
