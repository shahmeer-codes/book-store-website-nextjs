"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Layers, Star, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";
import type { Book } from "@/utils/mockData";

interface EbookCardProps {
  book: Book;
}

export function EbookCard({ book }: EbookCardProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(book.id);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    inWishlist ? removeFromWishlist(book.id) : addToWishlist(book);
  };

  return (
    <Link href={`/ebooks/${book.id}`} className="group block">
      <div className="relative rounded-2xl border border-border bg-card overflow-hidden card-hover">
        {/* Gradient Header */}
        <div className="relative h-44 overflow-hidden">
          <Image src={book.coverImage} alt={book.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-80" sizes="300px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

          <div className="absolute top-2 left-2">
            <Badge variant="success" className="text-[10px] gap-1"><BookOpen className="w-2.5 h-2.5" /> Free Read</Badge>
          </div>

          <button onClick={toggleWishlist}
            className={cn("absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md",
              inWishlist ? "bg-rose-500 text-white" : "bg-black/40 text-white hover:bg-rose-500")}>
            <Heart className={cn("w-3.5 h-3.5", inWishlist && "fill-current")} />
          </button>

          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center gap-1 text-white/80 text-xs">
              <Layers className="w-3.5 h-3.5" />
              <span>{book.chapterCount} chapters</span>
            </div>
          </div>
        </div>

        <div className="p-4">
          <Badge variant="secondary" className="text-[10px] mb-2">{book.category}</Badge>
          <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2 mb-1 group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-muted-foreground mb-3">{book.author}</p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium">{book.rating}</span>
              <span className="text-xs text-muted-foreground">({book.reviewCount.toLocaleString()})</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-3 text-xs gap-1 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500 hover:text-white"
            >
              <BookOpen className="w-3 h-3" /> Read Now
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
