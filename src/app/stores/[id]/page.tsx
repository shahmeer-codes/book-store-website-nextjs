"use client";
import React, { useState } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { EbookCard } from "@/components/ebooks/EbookCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStoreById, getBooksByStore } from "@/utils/mockData";
import { formatNumber } from "@/utils/formatDate";
import { Users, BookOpen, Store, Star, ShieldCheck, Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";

function StoreDetailClient({ storeId }: { storeId: string }) {
  const store = getStoreById(storeId);
  if (!store) notFound();

  const allBooks = getBooksByStore(storeId);
  const physicalBooks = allBooks.filter(b => b.type === "physical");
  const ebooks = allBooks.filter(b => b.type === "ebook");
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-16">
        {/* Banner */}
        <div className="relative h-56 md:h-72 overflow-hidden">
          <Image src={store.banner} alt={store.name} fill className="object-cover" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/70" />
          <Link href="/stores" className="absolute top-20 left-4 md:left-8 flex items-center gap-1.5 text-sm text-white/80 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> All Stores
          </Link>
        </div>

        <div className="container mx-auto px-4">
          {/* Store Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-12 mb-8 relative z-10">
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-4 border-background shadow-xl shrink-0">
              <Image src={store.logo} alt={store.name} fill className="object-cover" sizes="96px" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-display font-bold text-2xl md:text-3xl">{store.name}</h1>
                {store.isVerified && <ShieldCheck className="w-5 h-5 text-blue-400" />}
              </div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-foreground">{store.rating}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Users className="w-3.5 h-3.5" /> {formatNumber(store.followerCount)} followers
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Store className="w-3.5 h-3.5" /> {store.bookCount} books
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <BookOpen className="w-3.5 h-3.5" /> {store.ebookCount} eBooks
                </div>
              </div>
              {store.tags.map(t => <Badge key={t} variant="secondary" className="mr-1 text-xs">{t}</Badge>)}
            </div>
            <Button
              variant={isFollowing ? "secondary" : "gradient"}
              className="gap-2 shrink-0"
              onClick={() => setIsFollowing(!isFollowing)}
            >
              <Heart className={isFollowing ? "w-4 h-4 fill-current" : "w-4 h-4"} />
              {isFollowing ? "Following" : "Follow Store"}
            </Button>
          </div>

          <p className="text-muted-foreground leading-relaxed mb-8 max-w-2xl">{store.description}</p>

          {/* Tabs */}
          <Tabs defaultValue="books" className="mb-16">
            <TabsList className="mb-6">
              <TabsTrigger value="books">Physical Books ({physicalBooks.length})</TabsTrigger>
              <TabsTrigger value="ebooks">eBooks ({ebooks.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="books">
              {physicalBooks.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">No physical books yet</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                  {physicalBooks.map(b => <BookCard key={b.id} book={b} />)}
                </div>
              )}
            </TabsContent>
            <TabsContent value="ebooks">
              {ebooks.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">No eBooks yet</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {ebooks.map(b => <EbookCard key={b.id} book={b} />)}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function StoreDetailPage({ params }: { params: { id: string } }) {
  return <StoreDetailClient storeId={params.id} />;
}
