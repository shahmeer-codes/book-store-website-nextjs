"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils/formatDate";
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, ArrowLeft, ArrowRight, Package } from "lucide-react";
import toast from "react-hot-toast";

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl pt-20">
      <div className="bg-background border-b border-border/40 pb-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/5 border border-amber-500/20 text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-2">
              <ShoppingCart className="w-3.5 h-3.5" /> Pending Acquisition
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-extrabold tracking-tight">Shopping Basket</h1>
            </div>
          </div>
          {Array.isArray(cartItems) && cartItems.length > 0 && (
            <div className="flex items-center gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground bg-muted/40 px-4 py-2 rounded-xl border border-border/60">
                {cartCount} Units
              </p>
              <Button variant="ghost" size="sm" onClick={() => clearCart && clearCart()} className="h-10 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-destructive hover:bg-destructive/5">
                Purge Selection
              </Button>
            </div>
          )}
        </div>
      </div>

      {!Array.isArray(cartItems) || cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 bg-muted/5 border border-dashed border-border/60 rounded-[3rem] text-center">
          <div className="w-20 h-20 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mb-8">
            <ShoppingCart className="w-10 h-10 text-muted-foreground/30" />
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight mb-3">Basket is currently void</h3>
          <p className="text-muted-foreground font-medium max-w-sm mb-10 italic">"Explore our massive collection of physical publications to begin your acquisition."</p>
          <Button size="lg" className="h-14 px-10 rounded-2xl gap-3 font-bold text-sm bg-sky-600 hover:bg-sky-700 shadow-xl shadow-sky-500/20 transition-all hover:scale-[1.02]" asChild>
            <Link href="/books">Initialize Browsing <ArrowRight className="w-5 h-5 ml-1" /></Link>
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {Array.isArray(cartItems) && cartItems.map(({ book, quantity }) => {
              if (!book?.id) return null;
              return (
                <Card key={book.id} className="border-border/40 bg-background overflow-hidden shadow-sm group">
                  <CardContent className="p-6">
                    <div className="flex gap-6">
                      <div className="relative w-24 h-32 rounded-2xl overflow-hidden shrink-0 border border-border/60 shadow-sm transition-transform duration-500 group-hover:scale-105">
                        <Image src={book?.coverImage || "/placeholder-book.png"} alt={book?.title || "Book"} fill className="object-cover" sizes="96px" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div>
                            <h3 className="text-lg font-extrabold tracking-tight line-clamp-1 mb-1 group-hover:text-primary transition-colors">{book?.title || "Untitled"}</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Authored by {book?.author || "Anonymous"}</p>
                          </div>
                          <button
                            onClick={() => { if (book?.id) removeFromCart(String(book.id)); }}
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all border border-border/60"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-border/40">
                          <div className="flex items-center bg-muted/30 rounded-xl border border-border/40 px-1 py-1">
                            <button
                              onClick={() => { if (book?.id) updateQuantity(String(book.id), quantity - 1); }}
                              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-background transition-colors text-primary"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-10 text-center text-xs font-black tracking-widest text-primary">{quantity}</span>
                            <button
                              onClick={() => { if (book?.id) updateQuantity(String(book.id), quantity + 1); }}
                              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-background transition-colors text-primary"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Value</p>
                            <span className="text-xl font-black tracking-tight">{formatPrice((book?.price || 0) * (quantity || 0))}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Summary */}
          <div>
            <Card className="sticky top-24 border-border/40 bg-muted/5 rounded-[2.5rem] overflow-hidden shadow-xl shadow-primary/5">
              <CardHeader className="px-8 pt-8">
                <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground/60">Checkout Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-4 pb-6 border-b border-border/40">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Base Value ({cartCount} units)</span>
                    <span className="text-sm font-black tracking-tight">{formatPrice(cartTotal)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global Logistics</span>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-500 bg-emerald-500/5 text-[8px] font-bold uppercase tracking-widest px-2.5 py-1">Complimentary</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Protection Plan</span>
                    <Badge variant="outline" className="border-sky-500/30 text-sky-500 bg-sky-500/5 text-[8px] font-bold uppercase tracking-widest px-2.5 py-1">Secured</Badge>
                  </div>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs font-black uppercase tracking-widest">Authorized Total</span>
                  <span className="text-3xl font-black tracking-tighter text-primary">{formatPrice(cartTotal)}</span>
                </div>
                <div className="space-y-4 pt-4">
                  <Button
                    className="w-full h-14 rounded-2xl gap-3 font-bold text-xs uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                    onClick={() => toast("Checkout engine offline for maintenance. Please connect a payment provider in production.", { icon: "💳" })}
                  >
                    <CreditCard className="w-5 h-5" /> Execute Payment
                  </Button>
                  <Button variant="ghost" size="sm" className="w-full h-12 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted/50 group" asChild>
                    <Link href="/books"><ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" /> Continue Collection</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
