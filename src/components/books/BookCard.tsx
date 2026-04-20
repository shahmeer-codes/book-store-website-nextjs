"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ShoppingCart, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils/formatDate";
import { cn } from "@/lib/utils";
import type { Book } from "@/services/bookService";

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
          className={cn(
            "w-3 h-3",
            i <= Math.floor(rating)
              ? "fill-amber-400 text-amber-400"
              : i - 0.5 <= rating
              ? "fill-amber-400/50 text-amber-400"
              : "text-muted-foreground/20"
          )}
        />
      ))}
    </div>
  );
}

export function BookCard({ book, compact = false }: BookCardProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const inWishlist = isInWishlist(String(book.id));

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    inWishlist ? removeFromWishlist(String(book.id)) : addToWishlist(book);
  };

  const handleCartAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(book);
  };

  const detailHref = `/books/${book.id}`;

  return (
    <Link href={detailHref} className="group block h-full">
      <div className="relative h-full rounded-2xl border border-border/50 bg-card overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/5 dark:hover:shadow-black/40 hover:border-primary/20">
        {/* Cover Image */}
        <div className={cn("relative overflow-hidden bg-muted", compact ? "h-44" : "h-56")}>
          <Image
            src={book.coverImage || ""}
            alt={book.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            sizes="(max-width: 768px) 50vw, 300px"
            unoptimized={process.env.NODE_ENV === "development"}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {book.isTrending && (
              <Badge variant="outline" className="text-[9px] font-bold px-2 py-0.5 bg-black/40 backdrop-blur-md text-amber-400 border-amber-400/30 uppercase tracking-wider">Trending</Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={toggleWishlist}
            className={cn(
              "absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-sm",
              inWishlist
                ? "bg-rose-500 text-white scale-110"
                : "bg-black/30 text-white hover:bg-rose-500 hover:scale-110"
            )}
          >
            <Heart className={cn("w-3.5 h-3.5 transition-transform", inWishlist && "fill-current")} />
          </button>

          {/* Type badge at bottom */}
          <div className="absolute bottom-2.5 left-2.5">
            <Badge variant="outline" className="bg-black/50 backdrop-blur-sm border-white/10 text-white text-[10px] gap-1">
              <Package className="w-2.5 h-2.5" />
              Physical
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col">
          <div className="text-[10px] uppercase tracking-widest font-bold text-primary/70 mb-2">{book.category}</div>
          <h3 className="font-bold text-sm leading-snug line-clamp-2 mb-1.5 group-hover:text-primary transition-colors duration-200">
            {book.title}
          </h3>
          <p className="text-xs text-muted-foreground mb-3 font-medium">{book.author}</p>

          <div className="flex items-center gap-1.5 mb-4">
            <StarRating rating={book.rating ?? 5} />
            <span className="text-[11px] text-muted-foreground/60 font-medium">({(book.reviewCount ?? 0).toLocaleString()})</span>
          </div>

          <div className="flex items-center justify-between mt-auto pt-1">
            <div className="flex flex-col">
              <span className="font-extrabold text-[15px] text-foreground">
                {formatPrice(book.price)}
              </span>
            </div>
            
            <Button
              variant="default"
              size="sm"
              onClick={handleCartAdd}
              className="h-8 px-4 text-[11px] font-bold rounded-xl shadow-lg shadow-primary/10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300"
            >
              Buy Now
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
