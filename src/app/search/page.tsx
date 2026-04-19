"use client";
import React, { useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { EbookCard } from "@/components/ebooks/EbookCard";
import { StoreCard } from "@/components/stores/StoreCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { mockBooks, mockStores } from "@/utils/mockData";
import { Search } from "lucide-react";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const results = useMemo(() => {
    if (!query) return { books: [], ebooks: [], stores: [] };
    const q = query.toLowerCase();
    const books = mockBooks.filter(b => b.type === "physical" && (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)));
    const ebooks = mockBooks.filter(b => b.type === "ebook" && (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)));
    const stores = mockStores.filter(s => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
    return { books, ebooks, stores };
  }, [query]);

  const total = results.books.length + results.ebooks.length + results.stores.length;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            {query ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <Search className="w-5 h-5 text-muted-foreground" />
                  <Badge variant="secondary">{total} results</Badge>
                </div>
                <h1 className="font-display font-bold text-3xl md:text-4xl">
                  Results for <span className="text-gradient">&ldquo;{query}&rdquo;</span>
                </h1>
              </>
            ) : (
              <h1 className="font-display font-bold text-3xl">Search for books, eBooks, and stores</h1>
            )}
          </div>

          {!query ? (
            <div className="text-center py-24">
              <Search className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground">Use the search bar above to find books</p>
            </div>
          ) : total === 0 ? (
            <div className="text-center py-24">
              <Search className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="font-semibold text-xl mb-2">No results found</h3>
              <p className="text-muted-foreground text-sm">Try different keywords or browse categories</p>
            </div>
          ) : (
            <Tabs defaultValue="all">
              <TabsList className="mb-6">
                <TabsTrigger value="all">All ({total})</TabsTrigger>
                <TabsTrigger value="books">Books ({results.books.length})</TabsTrigger>
                <TabsTrigger value="ebooks">eBooks ({results.ebooks.length})</TabsTrigger>
                <TabsTrigger value="stores">Stores ({results.stores.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-10">
                {results.books.length > 0 && (
                  <div>
                    <h2 className="font-semibold text-lg mb-4">Physical Books</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                      {results.books.map(b => <BookCard key={b.id} book={b} />)}
                    </div>
                  </div>
                )}
                {results.ebooks.length > 0 && (
                  <div>
                    <h2 className="font-semibold text-lg mb-4">eBooks</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                      {results.ebooks.map(b => <EbookCard key={b.id} book={b} />)}
                    </div>
                  </div>
                )}
                {results.stores.length > 0 && (
                  <div>
                    <h2 className="font-semibold text-lg mb-4">Stores</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                      {results.stores.map(s => <StoreCard key={s.id} store={s} />)}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="books">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {results.books.map(b => <BookCard key={b.id} book={b} />)}
                </div>
              </TabsContent>
              <TabsContent value="ebooks">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {results.ebooks.map(b => <EbookCard key={b.id} book={b} />)}
                </div>
              </TabsContent>
              <TabsContent value="stores">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {results.stores.map(s => <StoreCard key={s.id} store={s} />)}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p>Loading search...</p></div>}>
      <SearchContent />
    </Suspense>
  );
}
