"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ShoppingCart, BookOpen, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils/formatDate";
import { cn } from "@/lib/utils";
import type { Book } from "@/utils/mockData";

interface BookCardProps {
  book: Book;
  compact?: boolean;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          className={cn("w-3 h-3", i <= Math.floor(rating) ? "fill-amber-400 text-amber-400" : i - 0.5 <= rating ? "fill-amber-400/50 text-amber-400" : "text-muted-foreground/30")}
        />
      ))}
    </div>
  );
}

export function BookCard({ book, compact = false }: BookCardProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const inWishlist = isInWishlist(book.id);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    inWishlist ? removeFromWishlist(book.id) : addToWishlist(book);
  };

  const handleCartAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (book.type === "physical") addToCart(book);
  };

  const detailHref = book.type === "ebook" ? `/ebooks/${book.id}` : `/books/${book.id}`;

  return (
    <Link href={detailHref} className="group block">
      <div className="relative rounded-2xl border border-border bg-card overflow-hidden card-hover">
        {/* Cover Image */}
        <div className={cn("relative overflow-hidden bg-muted", compact ? "h-44" : "h-56")}>
          <Image src={book.coverImage} alt={book.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 768px) 100vw, 300px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {book.isTrending && <Badge variant="brand" className="text-[10px] px-1.5 py-0.5">🔥 Trending</Badge>}
            {book.type === "ebook" && <Badge variant="success" className="text-[10px] px-1.5 py-0.5">Free Read</Badge>}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={toggleWishlist}
            className={cn(
              "absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-md",
              inWishlist ? "bg-rose-500 text-white" : "bg-black/40 text-white hover:bg-rose-500"
            )}
          >
            <Heart className={cn("w-3.5 h-3.5", inWishlist && "fill-current")} />
          </button>

          {/* Type badge at bottom */}
          <div className="absolute bottom-2 left-2">
            <Badge variant="outline" className="bg-black/60 border-white/20 text-white text-[10px] gap-1">
              {book.type === "ebook" ? <BookOpen className="w-2.5 h-2.5" /> : <Package className="w-2.5 h-2.5" />}
              {book.type === "ebook" ? "eBook" : "Physical"}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <Badge variant="secondary" className="text-[10px] mb-2">{book.category}</Badge>
          <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2 mb-1 group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-muted-foreground mb-2">{book.author}</p>

          <div className="flex items-center gap-1.5 mb-3">
            <StarRating rating={book.rating} />
            <span className="text-xs text-muted-foreground">({book.reviewCount.toLocaleString()})</span>
          </div>

          <div className="flex items-center justify-between">
            <span className={cn("font-bold text-sm", book.price === 0 ? "text-emerald-500" : "text-foreground")}>
              {formatPrice(book.price)}
            </span>
            {book.type === "physical" ? (
              <Button
                variant="gradient"
                size="sm"
                onClick={handleCartAdd}
                className="h-8 px-3 text-xs gap-1.5 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200"
              >
                <ShoppingCart className="w-3 h-3" /> Add
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs gap-1.5 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200"
              >
                <BookOpen className="w-3 h-3" /> Read
              </Button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
