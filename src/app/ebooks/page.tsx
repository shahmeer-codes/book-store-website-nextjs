"use client";
import React, { useState, useMemo } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EbookCard } from "@/components/ebooks/EbookCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEbooks, categories } from "@/utils/mockData";
import { Search, BookOpen, X } from "lucide-react";

export default function EbooksPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const allEbooks = getEbooks();

  const filtered = useMemo(() => {
    let books = allEbooks;
    if (selectedCategory !== "All") books = books.filter(b => b.category === selectedCategory);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      books = books.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    }
    return books;
  }, [searchQuery, selectedCategory, allEbooks]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        {/* Hero */}
        <div className="relative py-16 mb-8 overflow-hidden bg-gradient-to-br from-emerald-900/30 via-background to-background">
          <div className="absolute inset-0 bg-grid opacity-20" />
          <div className="container mx-auto px-4 relative z-10">
            <Badge variant="success" className="mb-3 gap-1.5"><BookOpen className="w-3 h-3" /> 100% Free</Badge>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-3">Free eBooks Library</h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Read chapter-by-chapter. No account needed. No subscriptions. Pure reading enjoyment.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              {["No Sign-up", "PDF Format", "Chapter Navigation", "Zoom & Fullscreen"].map(f => (
                <Badge key={f} variant="outline" className="bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">{f}</Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search eBooks..." className="pl-9" />
              {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-muted-foreground" /></button>}
            </div>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {["All", ...categories].map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${selectedCategory === cat ? "bg-emerald-500 text-white border-emerald-500" : "border-border hover:border-emerald-500/50 hover:text-emerald-600"}`}>
                {cat}
              </button>
            ))}
          </div>

          <p className="text-sm text-muted-foreground mb-5">{filtered.length} eBook{filtered.length !== 1 ? "s" : ""} available</p>

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-semibold">No eBooks found</h3>
              <p className="text-muted-foreground text-sm mt-1">Try a different search or category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filtered.map(book => <EbookCard key={book.id} book={book} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
