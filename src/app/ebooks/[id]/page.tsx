"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChapterCard } from "@/components/chapters/ChapterCard";
import { EbookCard } from "@/components/ebooks/EbookCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useWishlist } from "@/context/WishlistContext";
import { getBookById, getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";
import api from "@/services/api";
import { Star, Heart, BookOpen, Layers, ArrowLeft, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface Chapter {
  id: number;
  ebook_id: number;
  chapter_number: number;
  title: string;
  summary: string;
  pdf_url: string;
  duration: string;
}

function EbookDetailClient({ bookId }: { bookId: string }) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [relatedEbooks, setRelatedEbooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound_, setNotFound] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const b = await getBookById(bookId);
      if (!b || b.type !== "ebook") { setNotFound(true); return; }
      setBook(b);

      const [chaptersRes, related] = await Promise.all([
        api.get(`/ebooks/${bookId}`).then(r => r.data.data?.chapters ?? []).catch(() => []),
        getBooks({ type: "ebook", limit: 4 }).then(r => r.data.filter(e => String(e.id) !== bookId).slice(0, 3)),
      ]);

      setChapters(chaptersRes);
      setRelatedEbooks(related);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) setNotFound(true);
      else console.error("Failed to load ebook", err);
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
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="w-full aspect-[2/3] rounded-2xl" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="lg:col-span-3 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-20 w-full" />
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!book) return null;

  const inWishlist = isInWishlist(String(book.id));
  const totalDuration = chapters.reduce((acc, ch) => {
    const mins = parseInt(ch.duration ?? "0");
    return acc + (isNaN(mins) ? 0 : mins);
  }, 0);

  // Normalize chapter fields for ChapterCard
  const normalizedChapters = chapters.map(ch => ({
    id: String(ch.id),
    ebookId: bookId,
    chapterNumber: ch.chapter_number,
    title: ch.title,
    summary: ch.summary ?? "",
    pdfUrl: ch.pdf_url,
    duration: ch.duration ?? "~min",
  }));

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <Link href="/ebooks" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to eBooks
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 mb-16">
            {/* Left: Cover + Info */}
            <div className="lg:col-span-2">
              <div className="relative w-full max-w-xs mx-auto lg:mx-0 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-black/30 mb-6">
                <Image src={book.coverImage ?? book.cover_image ?? ""} alt={book.title} fill className="object-cover" sizes="300px" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <Badge variant="success" className="gap-1"><BookOpen className="w-3 h-3" /> Free to Read</Badge>
                </div>
              </div>

              <Card>
                <CardContent className="p-5 space-y-3">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div><p className="font-bold text-lg">{chapters.length}</p><p className="text-xs text-muted-foreground">Chapters</p></div>
                    <div><p className="font-bold text-lg">{totalDuration}m</p><p className="text-xs text-muted-foreground">Read time</p></div>
                    <div><p className="font-bold text-lg">{book.rating}</p><p className="text-xs text-muted-foreground">Rating</p></div>
                  </div>
                  <Button variant="gradient" size="lg" className="w-full gap-2" asChild>
                    <Link href={`/ebooks/${book.id}/read`}>
                      <Play className="w-4 h-4" /> Start Reading
                    </Link>
                  </Button>
                  <Button
                    variant="outline" size="lg"
                    className={cn("w-full gap-2", inWishlist && "border-rose-500 text-rose-500")}
                    onClick={() => inWishlist ? removeFromWishlist(String(book.id)) : addToWishlist(book as never)}
                  >
                    <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
                    {inWishlist ? "In Wishlist" : "Add to Wishlist"}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right: Details + Chapters */}
            <div className="lg:col-span-3">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary">{book.category}</Badge>
                <Badge variant="success">Free eBook</Badge>
              </div>

              <h1 className="font-display font-bold text-3xl md:text-4xl mb-2">{book.title}</h1>
              <p className="text-lg text-muted-foreground mb-4">by <span className="text-foreground font-medium">{book.author}</span></p>

              <div className="flex items-center gap-3 mb-5">
                {[1,2,3,4,5].map(i => <Star key={i} className={cn("w-4 h-4", i <= Math.round(book.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />)}
                <span className="font-semibold">{book.rating}</span>
                <span className="text-sm text-muted-foreground">({(book.reviewCount ?? 0).toLocaleString()} reviews)</span>
              </div>

              <p className="text-muted-foreground leading-relaxed mb-6">{book.description}</p>

              {/* Chapter List */}
              {normalizedChapters.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="w-5 h-5 text-primary" />
                    <h2 className="font-display font-bold text-xl">Chapters ({normalizedChapters.length})</h2>
                  </div>
                  <div className="space-y-2">
                    {normalizedChapters.map(ch => (
                      <ChapterCard key={ch.id} chapter={ch} ebookId={bookId} />
                    ))}
                  </div>
                </div>
              )}

              {normalizedChapters.length === 0 && (
                <div className="text-center py-10 border border-dashed border-border rounded-2xl">
                  <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">No chapters uploaded yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Related eBooks */}
          {relatedEbooks.length > 0 && (
            <section>
              <h2 className="font-display font-bold text-2xl mb-6">More Free eBooks</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {relatedEbooks.map(b => <EbookCard key={b.id} book={b as never} />)}
              </div>
            </section>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function EbookDetailPage({ params }: { params: { id: string } }) {
  return <EbookDetailClient bookId={params.id} />;
}
