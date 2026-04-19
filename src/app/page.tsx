import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Store, Users, TrendingUp, Sparkles, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookCard } from "@/components/books/BookCard";
import { EbookCard } from "@/components/ebooks/EbookCard";
import { StoreCard } from "@/components/stores/StoreCard";
import { getTrendingBooks, getFeaturedBooks, getEbooks, mockStores, adminStats, categories } from "@/utils/mockData";

const stats = [
  { label: "Books Available", value: "38K+", icon: BookOpen },
  { label: "Active Stores", value: "420+", icon: Store },
  { label: "Happy Readers", value: "128K+", icon: Users },
  { label: "Free eBooks", value: "550+", icon: Sparkles },
];

const features = [
  { icon: BookOpen, title: "Free eBook Reading", desc: "Access thousands of structured chapter-based eBooks absolutely free. Read on any device.", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { icon: Store, title: "Multi-Vendor Marketplace", desc: "Shop from hundreds of independent bookstores with unique curated collections.", color: "text-blue-500", bg: "bg-blue-500/10" },
  { icon: Zap, title: "Instant Access", desc: "Buy physical books, add to cart, and get delivery tracking. Seamless purchase flow.", color: "text-amber-500", bg: "bg-amber-500/10" },
  { icon: Shield, title: "Secure & Trusted", desc: "Every store is verified. Every transaction is secure. Your reading journey is safe.", color: "text-brand-500", bg: "bg-brand-500/10" },
];

export default function HomePage() {
  const trendingBooks = getTrendingBooks();
  const featuredBooks = getFeaturedBooks();
  const ebooks = getEbooks();
  const stores = mockStores.slice(0, 4);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-hero-gradient">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 py-32 text-center relative z-10">
          <Badge variant="brand" className="mb-6 px-4 py-1.5 text-sm gap-2 animate-fade-in">
            <Sparkles className="w-3.5 h-3.5" /> 550+ Free eBooks available now
          </Badge>

          <h1 className="font-display font-bold text-5xl md:text-7xl lg:text-8xl mb-6 text-white leading-[1.05] animate-fade-in">
            Your World of
            <br />
            <span className="text-gradient">Books & Stories</span>
          </h1>

          <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
            Discover, buy, and read thousands of books from independent stores. Free chapter-based eBooks, physical books delivered, and a marketplace built for book lovers.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
            <Button variant="gradient" size="xl" asChild className="gap-2 shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50">
              <Link href="/books">
                Explore Books <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="outline" size="xl" asChild className="border-white/20 text-white hover:bg-white/10 gap-2">
              <Link href="/ebooks">
                <BookOpen className="w-5 h-5" /> Read Free eBooks
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="glass rounded-2xl p-4 text-center">
                <Icon className="w-5 h-5 text-brand-400 mx-auto mb-2" />
                <div className="font-display font-bold text-2xl text-white mb-1">{value}</div>
                <div className="text-xs text-white/60">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending Books ───────────────────────────────────────────── */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-brand-500" />
              <Badge variant="brand">Hot Right Now</Badge>
            </div>
            <h2 className="font-display font-bold text-3xl md:text-4xl">Trending Books</h2>
            <p className="text-muted-foreground mt-1">What readers can't put down this week</p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex gap-1.5">
            <Link href="/books?filter=trending">View All <ArrowRight className="w-4 h-4" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {trendingBooks.map(book => <BookCard key={book.id} book={book} />)}
        </div>
        <div className="mt-6 text-center md:hidden">
          <Button variant="outline" asChild><Link href="/books">View All Books</Link></Button>
        </div>
      </section>

      {/* ── Free eBooks ──────────────────────────────────────────────── */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-emerald-500" />
                <Badge variant="success">100% Free</Badge>
              </div>
              <h2 className="font-display font-bold text-3xl md:text-4xl">Free eBooks</h2>
              <p className="text-muted-foreground mt-1">Chapter-by-chapter reading — no subscription needed</p>
            </div>
            <Button variant="outline" asChild className="hidden md:flex gap-1.5">
              <Link href="/ebooks">Browse eBooks <ArrowRight className="w-4 h-4" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {ebooks.map(book => <EbookCard key={book.id} book={book} />)}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-14">
          <Badge variant="secondary" className="mb-3">Why BookVault?</Badge>
          <h2 className="font-display font-bold text-3xl md:text-4xl mb-3">Everything you need to read & sell</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">A complete platform for book lovers and independent sellers alike</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(f => (
            <Card key={f.title} className="card-hover border-border/60">
              <CardContent className="p-6">
                <div className={`w-11 h-11 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────────────── */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display font-bold text-3xl md:text-4xl mb-2">Browse by Category</h2>
            <p className="text-muted-foreground">Find exactly what you are looking for</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map(cat => (
              <Link key={cat} href={`/books?category=${cat}`}>
                <div className="px-5 py-2.5 rounded-full border border-border bg-card hover:border-primary hover:bg-accent text-sm font-medium transition-all duration-200 cursor-pointer hover:-translate-y-0.5">
                  {cat}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Stores ───────────────────────────────────────────── */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Store className="w-5 h-5 text-blue-500" />
              <Badge variant="info">Top Sellers</Badge>
            </div>
            <h2 className="font-display font-bold text-3xl md:text-4xl">Featured Stores</h2>
            <p className="text-muted-foreground mt-1">Curated collections from top independent bookstores</p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex gap-1.5">
            <Link href="/stores">All Stores <ArrowRight className="w-4 h-4" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stores.map(store => <StoreCard key={store.id} store={store} />)}
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-600 via-purple-700 to-blue-700 p-12 text-center">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="relative z-10">
              <Badge className="bg-white/20 text-white border-white/30 mb-4">Start Today</Badge>
              <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-4">
                Ready to open your store?
              </h2>
              <p className="text-white/80 text-lg max-w-lg mx-auto mb-8">
                Join 420+ independent sellers. List your books, upload eBooks, and reach thousands of readers.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="xl" className="bg-white text-brand-700 hover:bg-white/90 font-semibold gap-2" asChild>
                  <Link href="/dashboard/my-store">Open Your Store <ArrowRight className="w-5 h-5" /></Link>
                </Button>
                <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
                  <Link href="/ebooks">Browse eBooks Free</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
