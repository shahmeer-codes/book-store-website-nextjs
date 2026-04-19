"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, BookOpen, Store, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/utils/formatDate";
import { cn } from "@/lib/utils";
import type { Store as StoreType } from "@/utils/mockData";

interface StoreCardProps {
  store: StoreType;
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <Link href={`/stores/${store.id}`} className="group block">
      <div className="rounded-2xl border border-border bg-card overflow-hidden card-hover">
        {/* Banner */}
        <div className="relative h-24 overflow-hidden bg-gradient-to-br from-brand-600/30 to-purple-600/20">
          <Image src={store.banner} alt={store.name} fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-500" sizes="400px" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40" />
        </div>

        <div className="p-4 -mt-6 relative">
          {/* Logo */}
          <div className="relative w-14 h-14 rounded-2xl border-2 border-background overflow-hidden shadow-lg mb-3">
            <Image src={store.logo} alt={store.name} fill className="object-cover" sizes="56px" />
          </div>

          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display font-bold text-sm group-hover:text-primary transition-colors">{store.name}</h3>
                {store.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="text-xs font-medium">{store.rating}</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-3 text-xs border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground"
              onClick={e => e.preventDefault()}
            >
              Follow
            </Button>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{store.description}</p>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><Users className="w-3 h-3" />{formatNumber(store.followerCount)}</div>
            <div className="flex items-center gap-1"><Store className="w-3 h-3" />{store.bookCount} books</div>
            <div className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{store.ebookCount} eBooks</div>
          </div>

          {store.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {store.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">{tag}</Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
