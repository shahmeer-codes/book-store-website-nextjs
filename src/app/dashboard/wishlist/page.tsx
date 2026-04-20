"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/utils/formatDate";
import { Heart, ShoppingCart, Trash2, BookOpen, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="space-y-6 animate-fade-in pt-20">
      <div className="bg-background border-b border-border/40 pb-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/5 border border-rose-500/20 text-[10px] font-bold text-rose-500 uppercase tracking-widest mb-2">
              <Heart className="w-3.5 h-3.5 fill-rose-500" /> Saved Collection
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">Your Wishlist</h1>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground bg-muted/40 px-4 py-2 rounded-xl border border-border/60">
            {wishlist?.length || 0} Volumes Identified
          </p>
        </div>
      </div>

      {!Array.isArray(wishlist) || wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 bg-muted/5 border border-dashed border-border/60 rounded-[3rem] text-center">
          <div className="w-20 h-20 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mb-8">
            <Heart className="w-10 h-10 text-muted-foreground/30" />
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight mb-3">No assets secured</h3>
          <p className="text-muted-foreground font-medium max-w-sm mb-10 italic">"Tap the heart icon on any publication to begin building your personal saved collection."</p>
          <Button size="lg" className="h-14 px-10 rounded-2xl gap-3 font-bold text-sm bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]" asChild>
            <Link href="/books">Explore Catalog <ArrowRight className="w-5 h-5 ml-1" /></Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {Array.isArray(wishlist) && wishlist.map(book => {
            const bookId = book?.id ? String(book.id) : null;
            if (!bookId) return null;
            const coverSrc = (book.coverImage ?? (book as unknown as { cover_image?: string }).cover_image) ?? "";
            return (
              <div key={bookId} className="group rounded-[2rem] border border-border/40 bg-background overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 hover:-translate-y-1">
                <div className="relative h-60 overflow-hidden bg-muted">
                  {coverSrc ? (
                    <Image src={coverSrc} alt={book?.title || "Book"} fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="300px" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted/50">
                      <BookOpen className="w-12 h-12 text-muted-foreground/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                  <Badge variant="outline" className="transparent absolute top-4 left-4 border-sky-500 text-sky-500 bg-sky-500/5 text-[9px] font-bold uppercase tracking-widest px-3 py-1 border-opacity-30">
                    Physical Unit
                  </Badge>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-base font-extrabold tracking-tight line-clamp-1 mb-1 group-hover:text-primary transition-colors">{book?.title || "Untitled"}</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-6">{book?.author || "Anonymous"}</p>

                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-border/40">
                    <span className="text-xl font-black tracking-tight">{formatPrice(book?.price || 0)}</span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={() => { if (bookId) removeFromWishlist(bookId); }} className="w-10 h-10 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 border-border/60 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button size="icon" className="w-10 h-10 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:scale-110 transition-transform" onClick={() => { if (book) addToCart(book as never); }}>
                        <ShoppingCart className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
