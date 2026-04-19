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
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allStores;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="bg-gradient-to-b from-muted/50 to-background py-14 mb-8">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 mb-3">
              <StoreIcon className="w-5 h-5 text-blue-500" />
              <Badge variant="info">Multi-Vendor</Badge>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-3">Book Stores</h1>
            <p className="text-muted-foreground text-lg">
              {loading ? "Loading stores..." : `Discover ${allStores.length} independent stores with unique collections`}
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="relative max-w-md mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search stores..." className="pl-9" />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>

          <p className="text-sm text-muted-foreground mb-6">
            {loading ? "Loading..." : `${filtered.length} store${filtered.length !== 1 ? "s" : ""} found`}
          </p>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Skeleton className="w-full h-40 rounded-2xl" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <StoreIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-semibold">No stores found</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
