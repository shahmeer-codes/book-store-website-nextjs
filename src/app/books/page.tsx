"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getBooks } from "@/services/bookService";
import type { Book } from "@/services/bookService";
import { Search, SlidersHorizontal, X } from "lucide-react";

const categories = [
  "Fiction", "Non-Fiction", "Science", "History", "Technology",
  "Self-Help", "Biography", "Romance", "Mystery", "Fantasy",
];

const priceRanges = [
  { label: "Any Price", min: 0, max: Infinity },
  { label: "Under $10", min: 0, max: 10 },
  { label: "$10 – $20", min: 10, max: 20 },
  { label: "Over $20", min: 20, max: Infinity },
];

function BookGridSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="w-full aspect-[2/3] rounded-2xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export default function BooksPage() {
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedPriceIdx, setSelectedPriceIdx] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getBooks({ type: "physical", limit: 100 });
      setAllBooks(data);
    } catch (err) {
      console.error("Failed to fetch books", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const filtered = useMemo(() => {
    let books = allBooks;
    if (selectedCategory !== "All") books = books.filter(b => b.category === selectedCategory);
    const pr = priceRanges[selectedPriceIdx];
    books = books.filter(b => b.price >= pr.min && b.price <= pr.max);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      books = books.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    }
    return books;
  }, [allBooks, searchQuery, selectedCategory, selectedPriceIdx]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="bg-gradient-to-b from-muted/50 to-background py-12 mb-8">
          <div className="container mx-auto px-4">
            <Badge variant="secondary" className="mb-3">Marketplace</Badge>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-3">Browse Books</h1>
            <p className="text-muted-foreground text-lg">
              {loading ? "Loading books..." : `${allBooks.length}+ books from independent stores`}
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Search + Filter toggle */}
          <div className="flex gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search title or author..." className="pl-9" />
              {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-muted-foreground" /></button>}
            </div>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="bg-card border border-border rounded-2xl p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-in">
              <div>
                <h3 className="text-sm font-semibold mb-3">Category</h3>
                <div className="flex flex-wrap gap-2">
                  {["All", ...categories].map(cat => (
                    <button key={cat} onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${selectedCategory === cat ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"}`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">Price Range</h3>
                <div className="flex flex-col gap-2">
                  {priceRanges.map((pr, i) => (
                    <button key={i} onClick={() => setSelectedPriceIdx(i)}
                      className={`text-left px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${selectedPriceIdx === i ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"}`}>
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Results count */}
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-muted-foreground">{loading ? "Loading..." : `${filtered.length} book${filtered.length !== 1 ? "s" : ""} found`}</p>
            {(selectedCategory !== "All" || selectedPriceIdx !== 0 || searchQuery) && (
              <Button variant="ghost" size="sm" onClick={() => { setSelectedCategory("All"); setSelectedPriceIdx(0); setSearchQuery(""); }} className="text-xs gap-1">
                <X className="w-3 h-3" /> Clear filters
              </Button>
            )}
          </div>

          {/* Grid */}
          {loading ? (
            <BookGridSkeleton />
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No books found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {filtered.map(book => <BookCard key={book.id} book={book as never} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
