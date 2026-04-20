"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getBookById } from "@/services/bookService";
import { getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";
import { formatPrice } from "@/utils/formatDate";
import { Star, Heart, ShoppingCart, Store, Package, ArrowLeft, Shield, Clock, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={cn("w-4 h-4", i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
      ))}
    </div>
  );
}

function BookDetailClient({ bookId }: { bookId: string }) {
  const { addToCart, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [book, setBook] = useState<Book | null>(null);
  const [related, setRelated] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound_, setNotFound] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const b = await getBookById(bookId);
      if (!b || b.type !== "physical") { setNotFound(true); return; }
      setBook(b);
      // Fetch related books in same category
      const { data: rel } = await getBooks({ type: "physical", limit: 5 });
      setRelated(rel.filter(r => String(r.id) !== bookId).slice(0, 4));
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) setNotFound(true);
      else console.error("Failed to load book", err);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => { load(); }, [load]);

  if (notFound_) notFound();

  if (loading) {
    return (
      <div className="min-h-screen"><Navbar />
        <div className="pt-24 pb-20 container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="w-72 h-[420px] rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!book) return null;

  const inWishlist = isInWishlist(String(book.id));
  const bookId_ = String(book.id);
  const tags = Array.isArray(book.tags) ? book.tags : [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <Link href="/books" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Books
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Cover */}
            <div className="flex justify-center lg:justify-start">
              <div className="relative w-72 h-[420px] rounded-2xl overflow-hidden shadow-2xl shadow-black/30">
                <Image src={book.coverImage || ""} alt={book.title} fill className="object-cover" sizes="288px" />
                <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-2xl" />
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary">{book.category}</Badge>
                <Badge variant="outline"><Package className="w-3 h-3 mr-1" /> Physical Book</Badge>
                {book.isTrending && <Badge variant="brand">🔥 Trending</Badge>}
              </div>

              <h1 className="font-display font-bold text-3xl md:text-4xl mb-2 leading-tight">{book.title}</h1>
              <p className="text-lg text-muted-foreground mb-4">by <span className="text-foreground font-medium">{book.author}</span></p>

              <div className="flex items-center gap-3 mb-5">
                <StarRating rating={book.rating ?? 0} />
                <span className="font-semibold">{book.rating}</span>
                <span className="text-sm text-muted-foreground">({(book.reviewCount ?? 0).toLocaleString()} reviews)</span>
              </div>

              <p className="text-muted-foreground leading-relaxed mb-6">{book.description}</p>

              <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag: string) => <Badge key={tag} variant="outline" className="text-xs">#{tag}</Badge>)}
              </div>

              {/* Price & Actions */}
              <div className="bg-muted/30 border border-border/40 rounded-[2rem] p-8 mb-8 shadow-sm">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-border/40">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Retail Price</p>
                    <span className="font-extrabold text-4xl tracking-tight">{formatPrice(book.price)}</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold border-amber-500/30 text-amber-500 bg-amber-500/5 uppercase tracking-widest px-2.5 py-1">Limited Inventory</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <Button variant="default" size="lg" className="sm:col-span-3 h-14 rounded-2xl gap-3 font-bold text-sm bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-100" onClick={() => addToCart(book as never)}>
                    <ShoppingCart className="w-5 h-5" />
                    {isInCart(bookId_) ? "View in Basket" : "Purchase Copy"}
                  </Button>
                  <Button
                    variant="outline" size="lg"
                    onClick={() => inWishlist ? removeFromWishlist(bookId_) : addToWishlist(book as never)}
                    className={cn("h-14 rounded-2xl border-border/60 hover:bg-muted transition-all", inWishlist && "border-rose-500/30 text-rose-500 bg-rose-500/5 hover:bg-rose-500/10")}
                  >
                    <Heart className={cn("w-5 h-5", inWishlist && "fill-current")} />
                  </Button>
                </div>
              </div>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Shield, text: "Secure Payment" },
                  { icon: Clock, text: "Fast Delivery" },
                  { icon: Bookmark, text: "Easy Returns" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border bg-card/50 text-center">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Store Info */}
          <Card className="mb-16 border-border/40 bg-muted/5 rounded-[2rem] overflow-hidden group">
            <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-background border border-border/60 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-500">
                  <Store className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Authorized Retailer</p>
                    <Badge variant="outline" className="text-[8px] font-bold border-sky-500/30 text-sky-500 bg-sky-500/5 px-2">Verified</Badge>
                  </div>
                  <p className="font-extrabold text-xl tracking-tight">{book.storeName}</p>
                </div>
              </div>
              <Button variant="outline" size="lg" asChild className="rounded-xl font-bold text-xs uppercase tracking-widest h-12 px-8 border-border/60">
                <Link href={`/stores/${book.storeId}`}>Visit Showcase</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Related */}
          {related.length > 0 && (
            <section>
              <h2 className="font-display font-bold text-2xl mb-6">Related Books</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {related.map(b => <BookCard key={b.id} book={b as never} />)}
              </div>
            </section>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  return <BookDetailClient bookId={resolvedParams.id} />;
}
