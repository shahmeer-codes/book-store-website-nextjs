"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getBookById, mockBooks } from "@/utils/mockData";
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
  const book = getBookById(bookId);
  const { addToCart, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  if (!book || book.type !== "physical") notFound();

  const inWishlist = isInWishlist(book.id);
  const related = mockBooks.filter(b => b.category === book.category && b.id !== book.id && b.type === "physical").slice(0, 4);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          {/* Back */}
          <Link href="/books" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Books
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Cover */}
            <div className="flex justify-center lg:justify-start">
              <div className="relative w-72 h-[420px] rounded-2xl overflow-hidden shadow-2xl shadow-black/30">
                <Image src={book.coverImage} alt={book.title} fill className="object-cover" sizes="288px" />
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
                <StarRating rating={book.rating} />
                <span className="font-semibold">{book.rating}</span>
                <span className="text-sm text-muted-foreground">({book.reviewCount.toLocaleString()} reviews)</span>
              </div>

              <p className="text-muted-foreground leading-relaxed mb-6">{book.description}</p>

              <div className="flex flex-wrap gap-2 mb-6">
                {book.tags.map(tag => <Badge key={tag} variant="outline" className="text-xs">#{tag}</Badge>)}
              </div>

              {/* Price & Actions */}
              <div className="bg-card border border-border rounded-2xl p-5 mb-5">
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="font-display font-bold text-3xl">{formatPrice(book.price)}</span>
                  {book.stock && book.stock < 15 && (
                    <Badge variant="warning" className="text-xs">Only {book.stock} left</Badge>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="gradient"
                    size="lg"
                    className="flex-1 gap-2"
                    onClick={() => addToCart(book)}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {isInCart(book.id) ? "Added to Cart" : "Add to Cart"}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => inWishlist ? removeFromWishlist(book.id) : addToWishlist(book)}
                    className={cn("gap-2", inWishlist && "border-rose-500 text-rose-500 hover:bg-rose-500/10")}
                  >
                    <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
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
          <Card className="mb-12">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
                  <Store className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sold by</p>
                  <p className="font-semibold">{book.storeName}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/stores/${book.storeId}`}>Visit Store</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Related */}
          {related.length > 0 && (
            <section>
              <h2 className="font-display font-bold text-2xl mb-6">Related Books</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {related.map(b => <BookCard key={b.id} book={b} />)}
              </div>
            </section>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function BookDetailPage({ params }: { params: { id: string } }) {
  return <BookDetailClient bookId={params.id} />;
}
