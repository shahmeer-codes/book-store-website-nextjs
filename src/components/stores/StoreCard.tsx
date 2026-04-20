"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, BookOpen, Store, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/utils/formatDate";
import { cn } from "@/lib/utils";
import type { Store as StoreType } from "@/services/storeService";

interface StoreCardProps {
  store: StoreType;
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <Link href={`/stores/${store.id}`} className="group block h-full">
      <div className="h-full rounded-2xl border border-border/50 bg-card overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/5 dark:hover:shadow-black/40 hover:border-primary/20">
        {/* Banner */}
        <div className="relative h-28 overflow-hidden bg-muted">
          <Image
            src={(store.banner as string || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200&auto=format")}
            alt={store.name ?? ""}
            fill
            className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700 ease-out"
            sizes="400px"
            unoptimized={process.env.NODE_ENV === "development"}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40" />
        </div>

        <div className="p-4 -mt-6 relative">
          {/* Logo */}
          <div className="relative w-14 h-14 rounded-2xl border-[3px] border-card overflow-hidden shadow-xl mb-3.5">
            <Image
              src={(store.logo as string || store.logo_url as string || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200&auto=format")}
              alt={store.name ?? ""}
              fill
              className="object-cover"
              sizes="56px"
              unoptimized={process.env.NODE_ENV === "development"}
            />
          </div>

          <div className="flex items-start justify-between mb-2.5">
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm group-hover:text-primary transition-colors duration-200">{store.name}</h3>
                {true && <ShieldCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-bold text-foreground">{store.rating ?? "5.0"}</span>
              </div>
            </div>
            <Button
              variant="default"
              size="sm"
              className="h-8 px-4 text-[11px] font-bold rounded-xl shadow-lg shadow-primary/10 transition-all opacity-0 group-hover:opacity-100 duration-300"
              onClick={e => e.preventDefault()}
            >
              Follow
            </Button>
          </div>

          <p className="text-[11px] text-muted-foreground line-clamp-2 mb-4 leading-relaxed font-medium">{store.description}</p>

          <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
            <div className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{formatNumber(0 || 0)}</div>
            <div className="flex items-center gap-1.5"><Store className="w-3.5 h-3.5" />{(store.bookCount || store.book_count || 0) ?? 0} items</div>
          </div>

          {Array.isArray([]) && [].length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {[].slice(0, 3).map(tag => (
                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">{tag}</Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
