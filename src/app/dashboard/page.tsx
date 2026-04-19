"use client";
import React from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookCard } from "@/components/books/BookCard";
import { mockBooks, adminStats } from "@/utils/mockData";
import { BookOpen, Heart, Store, Plus, TrendingUp, ShoppingCart, ArrowRight, Sparkles } from "lucide-react";

const quickStats = [
  { label: "My Books", value: "3", icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10" },
  { label: "Wishlist", value: "5", icon: Heart, color: "text-rose-500", bg: "bg-rose-500/10" },
  { label: "My Store", value: "Active", icon: Store, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { label: "Orders", value: "12", icon: ShoppingCart, color: "text-amber-500", bg: "bg-amber-500/10" },
];

export default function DashboardPage() {
  const { user } = useUser();
  const recentBooks = mockBooks.filter(b => b.type === "physical").slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-brand-600 to-purple-700 p-7">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-brand-200" />
              <span className="text-brand-200 text-sm font-medium">Welcome back</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-3xl text-white mb-1">
              {user?.firstName ? `Hey, ${user.firstName}! 👋` : "Your Dashboard"}
            </h1>
            <p className="text-white/70 text-sm">Here&apos;s what&apos;s happening with your books today.</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" className="bg-white text-brand-700 hover:bg-white/90 gap-1.5" asChild>
              <Link href="/dashboard/create-book"><Plus className="w-3.5 h-3.5" /> Add Book</Link>
            </Button>
            <Button size="sm" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
              <Link href="/dashboard/my-store">My Store</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="card-hover">
            <CardContent className="p-5">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="font-display font-bold text-2xl mb-0.5">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Marketplace */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-500" />
            <h2 className="font-display font-bold text-xl">Trending Now</h2>
          </div>
          <Button variant="ghost" size="sm" asChild className="gap-1">
            <Link href="/books">Browse all <ArrowRight className="w-3.5 h-3.5" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {recentBooks.map(b => <BookCard key={b.id} book={b} />)}
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Quick Actions</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Add Physical Book", href: "/dashboard/create-book", icon: Plus, color: "bg-blue-500" },
              { label: "Upload eBook", href: "/dashboard/create-ebook", icon: BookOpen, color: "bg-emerald-500" },
              { label: "View Wishlist", href: "/dashboard/wishlist", icon: Heart, color: "bg-rose-500" },
              { label: "Store Settings", href: "/dashboard/my-store", icon: Store, color: "bg-amber-500" },
            ].map(({ label, href, icon: Icon, color }) => (
              <Link key={href} href={href}>
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-primary/50 hover:bg-accent transition-all text-center cursor-pointer group">
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-medium leading-tight">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
