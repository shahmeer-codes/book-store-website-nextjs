"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStoreById } from "@/services/storeService";
import { getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";
import { formatNumber } from "@/utils/formatDate";
import { Users, BookOpen, Store, ShieldCheck, Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

function StoreDetailClient({ storeId }: { storeId: string }) {
  const [store, setStore] = useState<Awaited<ReturnType<typeof getStoreById>> | null>(null);
  const [physicalBooks, setPhysicalBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [notFound_, setNotFound] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [storeData, booksData] = await Promise.all([
        getStoreById(storeId),
        getBooks({ storeId, limit: 50 }),
      ]);
      setStore(storeData);
      setPhysicalBooks(booksData.data);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) setNotFound(true);
      else console.error("Failed to load store", err);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => { load(); }, [load]);

  if (notFound_) notFound();

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="pt-16">
          <Skeleton className="w-full h-72" />
          <div className="container mx-auto px-4 mt-6 space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-8">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-2xl" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!store) return null;

  const tags = Array.isArray(store.tags) ? store.tags : [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-16">
        {/* Banner */}
        <div className="relative h-64 md:h-80 overflow-hidden bg-muted">
          {store.banner && (
            <Image src={store.banner || ""} alt={store.name ?? ""} fill className="object-cover" sizes="100vw" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
          <Link href="/stores" className="absolute top-8 left-4 md:left-8 flex items-center gap-2 px-4 py-2 rounded-xl bg-background/20 backdrop-blur-md border border-white/10 text-sm font-bold text-white hover:bg-white/20 transition-all">
            <ArrowLeft className="w-4 h-4" /> Return to Directory
          </Link>
        </div>

        <div className="container mx-auto px-4">
          {/* Store Header */}
          <div className="flex flex-col md:flex-row items-start md:items-end gap-8 -mt-20 mb-10 relative z-10">
            <div className="relative w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-background shadow-2xl shadow-primary/20 shrink-0 bg-background group">
              {store.logo ? (
                <Image src={store.logo || ""} alt={store.name ?? ""} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="128px" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted/50">
                  <Store className="w-12 h-12 text-muted-foreground/30" />
                </div>
              )}
            </div>
            <div className="flex-1 pb-2">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">{store.name}</h1>
                {store.isVerified && (
                   <Badge variant="outline" className="text-[10px] font-bold border-sky-500/30 text-sky-500 bg-sky-500/5 px-2.5 py-1 uppercase tracking-widest gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Vendor
                   </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-6 text-[11px] font-bold text-muted-foreground uppercase tracking-[0.1em]">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> {formatNumber(0)} Supporters
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" /> {store.bookCount || 0} Publications
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {tags.map((t: string) => <Badge key={t} variant="secondary" className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-muted/50">#{t}</Badge>)}
              </div>
            </div>
            <Button
              variant={isFollowing ? "outline" : "default"}
              size="lg"
              className={cn(
                "h-14 px-8 rounded-2xl gap-3 font-bold text-sm transition-all shadow-xl hover:scale-[1.02] active:scale-100",
                isFollowing ? "border-primary/20 text-primary bg-primary/5" : "bg-primary text-primary-foreground shadow-primary/20"
              )}
              onClick={() => setIsFollowing(!isFollowing)}
            >
              <Heart className={cn("w-5 h-5", isFollowing && "fill-current")} />
              {isFollowing ? "Subscription Active" : "Support Vendor"}
            </Button>
          </div>

          <p className="text-muted-foreground leading-relaxed mb-12 max-w-3xl font-medium text-lg italic opacity-80 border-l-4 border-primary/20 pl-6">"{store.description}"</p>

          <Tabs defaultValue="books" className="mb-20">
            <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-border/40 overflow-x-auto">
              <TabsList className="bg-muted/50 p-1 rounded-xl">
                <TabsTrigger value="books" className="px-6 py-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-lg font-bold text-xs uppercase tracking-widest">Catalog ({physicalBooks.length})</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="books">
              {physicalBooks.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">No books yet</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                  {physicalBooks.map(b => <BookCard key={b.id} book={b as never} />)}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function StoreDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  return <StoreDetailClient storeId={resolvedParams.id} />;
}
