"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, X, BookOpen, SlidersHorizontal } from "lucide-react";
import { getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";

import { Suspense } from "react";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [results, setResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(query);

  const fetchResults = useCallback(async (q: string) => {
    try {
      setLoading(true);
      const { data } = await getBooks({ search: q, limit: 20 });
      setResults(data);
    } catch (err) {
      console.error("Search fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResults(query);
    setSearchTerm(query);
  }, [query, fetchResults]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults(searchTerm);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto mb-16 text-center">
            <Badge variant="outline" className="mb-4 text-[10px] font-bold border-primary/20 text-primary bg-primary/5 px-3 py-1 uppercase tracking-widest">Global Search</Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-8">What are you looking for?</h1>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title, author, or publisher..."
                  className="pl-12 h-14 bg-background border-border shadow-xl shadow-primary/5 rounded-2xl text-base focus-visible:ring-primary/20 transition-all font-medium"
                />
              </div>
              <Button type="submit" size="lg" className="h-14 px-10 rounded-2xl font-bold bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-100">Initialize Search</Button>
            </form>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters - Placeholder for now */}
            <aside className="w-full md:w-64 shrink-0 space-y-6 hidden md:block">
              <div>
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </h3>
                {/* Filters go here */}
                <div className="p-4 rounded-xl border border-dashed border-border text-center">
                  <p className="text-xs text-muted-foreground">Detailed filters coming soon</p>
                </div>
              </div>
            </aside>

            {/* Results Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/40">
                <div className="flex items-center gap-3">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                   <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{loading ? "Searching indices..." : `${results.length} matched publications`}</p>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-[2/3] rounded-2xl" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : results.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.map(book => <BookCard key={book.id} book={book as any} />)}
                </div>
              ) : (
                <div className="text-center py-24 bg-muted/5 rounded-[3rem] border border-dashed border-border/60">
                  <div className="w-16 h-16 rounded-[2rem] bg-muted/50 flex items-center justify-center mx-auto mb-6">
                    <Search className="w-8 h-8 text-muted-foreground/30" />
                  </div>
                  <h3 className="font-extrabold text-2xl tracking-tight mb-2">No matches identified</h3>
                  <p className="text-muted-foreground font-medium max-w-sm mx-auto mb-8">
                    We couldn't locate any volumes matching <span className="text-foreground font-bold">"{searchTerm}"</span>. Try adjusting your vocabulary or browsing general categories.
                  </p>
                  <Button variant="outline" className="rounded-xl font-bold text-xs uppercase tracking-widest px-8 border-border/60" onClick={() => fetchResults("")}>Clear Search Terms</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-6">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Initializing Search Engine</p>
        </div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
