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
import { cn } from "@/lib/utils";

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
      setAllBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch books", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const filtered = useMemo(() => {
    let books = Array.isArray(allBooks) ? allBooks : [];
    if (selectedCategory !== "All") books = books.filter(b => b?.category === selectedCategory);
    const pr = priceRanges[selectedPriceIdx] || priceRanges[0];
    books = books.filter(b => (b?.price || 0) >= pr.min && (b?.price || 0) <= pr.max);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      books = books.filter(b => 
        (b?.title || "").toLowerCase().includes(q) || 
        (b?.storeName || b?.store_name || "").toLowerCase().includes(q)
      );
    }
    return books;
  }, [allBooks, searchQuery, selectedCategory, selectedPriceIdx]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="bg-background py-16 border-b border-border/40">
          <div className="container mx-auto px-4 text-center">
            <Badge variant="outline" className="mb-4 text-[10px] font-bold border-primary/20 text-primary bg-primary/5 px-3 py-1 uppercase tracking-widest">Global Catalog</Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">Discover Your Next Read</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium leading-relaxed">
              Explore {loading ? "our massive collection" : `${allBooks?.length || 0}+ titles`} curated from professional bookstores and independent sellers.
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Search + Filter toggle */}
          <div className="flex flex-col md:flex-row gap-4 mb-10 -mt-8 items-center justify-center">
            <div className="relative w-full max-w-xl group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
                placeholder="Search by title, author, or publisher..." 
                className="pl-12 h-14 bg-background border-border shadow-xl shadow-primary/5 rounded-2xl text-base focus-visible:ring-primary/20 transition-all font-medium" 
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)} 
              className={cn(
                "h-14 px-8 rounded-2xl gap-3 font-bold text-sm transition-all shadow-xl shadow-primary/5",
                showFilters ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:bg-muted"
              )}
            >
              <SlidersHorizontal className="w-4 h-4" /> {showFilters ? "Hide Panel" : "Filter Options"}
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="bg-muted/30 border border-border/40 rounded-[2.5rem] p-8 mb-10 grid grid-cols-1 lg:grid-cols-4 gap-8 animate-fade-in relative">
              <div className="lg:col-span-3">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Categories</h3>
                <div className="flex flex-wrap gap-2.5">
                  {["All", ...categories].map(cat => (
                    <button key={cat} onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "px-5 py-2.5 rounded-xl text-xs font-bold border transition-all duration-300",
                        selectedCategory === cat 
                          ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" 
                          : "bg-background border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary"
                      )}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-1">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">Price Filtering</h3>
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
                  {priceRanges.map((pr, i) => (
                    <button key={i} onClick={() => setSelectedPriceIdx(i)}
                      className={cn(
                        "text-left px-5 py-3 rounded-xl text-xs font-bold border transition-all duration-300",
                        selectedPriceIdx === i 
                          ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" 
                          : "bg-background border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary"
                      )}>
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Results count */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/40">
            <div className="flex items-center gap-3">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
               <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{loading ? "Synchronizing catalog..." : `${filtered?.length || 0} volumes available`}</p>
            </div>
            {(selectedCategory !== "All" || selectedPriceIdx !== 0 || searchQuery) && (
              <Button variant="ghost" size="sm" onClick={() => { setSelectedCategory("All"); setSelectedPriceIdx(0); setSearchQuery(""); }} className="text-[11px] font-bold uppercase tracking-widest gap-2 hover:bg-muted rounded-xl px-4">
                <X className="w-3.5 h-3.5" /> Reset Selection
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
              {Array.isArray(filtered) && filtered.map(book => <BookCard key={book?.id} book={book as never} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
