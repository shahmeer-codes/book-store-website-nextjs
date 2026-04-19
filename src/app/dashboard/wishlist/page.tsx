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

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500" /> My Wishlist
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{wishlist.length} item{wishlist.length !== 1 ? "s" : ""} saved</p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center border border-dashed border-border rounded-2xl">
          <Heart className="w-16 h-16 text-muted-foreground/20" />
          <h3 className="font-semibold text-xl">Your wishlist is empty</h3>
          <p className="text-muted-foreground text-sm max-w-xs">Browse books and tap the heart icon to save them for later</p>
          <Button variant="gradient" asChild>
            <Link href="/books">Browse Books <ArrowRight className="w-4 h-4 ml-1" /></Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {wishlist.map(book => {
            const bookId = String(book.id);
            const coverSrc = (book.coverImage ?? (book as unknown as { cover_image?: string }).cover_image) ?? "";
            return (
              <div key={bookId} className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col">
                <div className="relative h-44 overflow-hidden bg-muted">
                  {coverSrc ? (
                    <Image src={coverSrc} alt={book.title} fill className="object-cover" sizes="300px" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-10 h-10 text-muted-foreground/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <Badge variant={book.type === "ebook" ? "success" : "secondary"} className="absolute top-2 left-2 text-[10px]">
                    {book.type === "ebook" ? "Free eBook" : "Physical"}
                  </Badge>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-sm line-clamp-2 mb-1">{book.title}</h3>
                  <p className="text-xs text-muted-foreground mb-auto">{book.author}</p>
                  <p className="font-bold text-base mt-3 mb-3">{formatPrice(book.price)}</p>
                  <div className="flex gap-2">
                    {book.type === "physical" ? (
                      <Button variant="gradient" size="sm" className="flex-1 gap-1.5 text-xs" onClick={() => addToCart(book as never)}>
                        <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs border-emerald-500/50 text-emerald-500" asChild>
                        <Link href={`/ebooks/${bookId}`}><BookOpen className="w-3.5 h-3.5" /> Read Free</Link>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => removeFromWishlist(bookId)} className="px-2.5 text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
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
