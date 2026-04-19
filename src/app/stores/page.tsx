"use client";
import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StoreCard } from "@/components/stores/StoreCard";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { mockStores } from "@/utils/mockData";
import { Search, Store, X } from "lucide-react";

export default function StoresPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = mockStores.filter(s =>
    !searchQuery || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-20">
        {/* Hero */}
        <div className="bg-gradient-to-b from-muted/50 to-background py-14 mb-8">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 mb-3">
              <Store className="w-5 h-5 text-blue-500" />
              <Badge variant="info">Multi-Vendor</Badge>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-3">Book Stores</h1>
            <p className="text-muted-foreground text-lg">Discover {mockStores.length} independent stores with unique collections</p>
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

          <p className="text-sm text-muted-foreground mb-6">{filtered.length} store{filtered.length !== 1 ? "s" : ""} found</p>

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Store className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-semibold">No stores found</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map(store => <StoreCard key={store.id} store={store} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
