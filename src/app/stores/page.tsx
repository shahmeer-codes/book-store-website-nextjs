"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StoreCard } from "@/components/stores/StoreCard";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getStores } from "@/services/storeService";
import type { Store } from "@/services/storeService";
import { Search, Store as StoreIcon, X } from "lucide-react";

export default function StoresPage() {
  const [stores, setStores] = useState<ReturnType<typeof normalizeStore>[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // normalizeStore is imported via getStores but we need the return type
  type NStore = Awaited<ReturnType<typeof getStores>>[number];
  const [allStores, setAllStores] = useState<NStore[]>([]);

  const fetchStores = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getStores();
      setAllStores(data);
    } catch (err) {
      console.error("Failed to fetch stores", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const filtered = searchQuery
    ? allStores.filter(s =>
        (s.name ?? s.store_name ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.description ?? "No description").toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allStores;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="bg-background py-16 border-b border-border/40">
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
               <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                <StoreIcon className="w-5 h-5 text-primary" />
               </div>
               <Badge variant="outline" className="text-[10px] font-bold border-sky-500/30 text-sky-500 bg-sky-500/5 px-3 py-1 uppercase tracking-widest">Vendor Network</Badge>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">Curated Book Stores</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium leading-relaxed">
              {loading ? "Searching our vendor community..." : `Connect with ${allStores.length} independent retailers offering specialized literary collections.`}
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="flex justify-center mb-12 -mt-10">
            <div className="relative w-full max-w-xl group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
                placeholder="Find a specific store or dealer..." 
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
          </div>

          <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/40">
            <div className="flex items-center gap-3">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
               <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{loading ? "Validating retailers..." : `${filtered.length} verified vendors`}</p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-4">
                  <Skeleton className="w-full h-48 rounded-[2rem]" />
                  <div className="space-y-3">
                    <Skeleton className="h-6 w-2/3 rounded-lg" />
                    <Skeleton className="h-4 w-full rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24 bg-muted/5 rounded-[3rem] border border-dashed border-border/60">
              <div className="w-16 h-16 rounded-[2rem] bg-muted/50 flex items-center justify-center mx-auto mb-6">
                <StoreIcon className="w-8 h-8 text-muted-foreground/30" />
              </div>
              <h3 className="font-extrabold text-2xl tracking-tight mb-2">No vendors located</h3>
              <p className="text-muted-foreground font-medium">Try refining your search to discover more stores.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filtered.map(store => <StoreCard key={store.id} store={store as never} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

// Satisfy the linter – normalizeStore is used via getStores()
function normalizeStore(s: Store) { return s; }
