"use client";
import React from "react";
import { X, ShoppingCart, Trash2, Plus, Minus, CreditCard, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

export function CartDrawer() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount, isCartOpen, setIsCartOpen } = useCart();

  return (
    <>
      {/* Backdrop */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-full max-w-md z-50 bg-background border-l border-border",
          "shadow-2xl shadow-black/10 dark:shadow-black/30",
          "flex flex-col transition-transform duration-300 ease-out",
          isCartOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-base">Shopping Cart</h2>
            {cartCount > 0 && (
              <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full px-2 py-0.5">
                {cartCount}
              </span>
            )}
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsCartOpen(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Items */}
        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted/80 flex items-center justify-center">
              <ShoppingCart className="w-8 h-8 text-muted-foreground/30" />
            </div>
            <div>
              <p className="font-semibold text-sm mb-1">Your cart is empty</p>
              <p className="text-xs text-muted-foreground">Browse our books and add some to your cart</p>
            </div>
            <Button variant="gradient" size="sm" onClick={() => setIsCartOpen(false)} asChild>
              <Link href="/books">Browse Books <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-5">
              <div className="space-y-3">
                {cartItems.map(({ book, quantity }) => (
                  <div key={book.id} className="flex gap-3 p-3 rounded-xl border border-border/60 bg-card transition-all hover:border-border">
                    <div className="relative w-14 h-20 rounded-lg overflow-hidden shrink-0 bg-muted">
                      <Image src={book.coverImage || ""} alt={book.title} fill className="object-cover" sizes="56px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold line-clamp-1 mb-0.5">{book.title}</p>
                      <p className="text-xs text-muted-foreground mb-2">{book.author}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(String(book.id), quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">{quantity}</span>
                          <button
                            onClick={() => updateQuantity(String(book.id), quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{formatPrice(book.price * quantity)}</span>
                          <button
                            onClick={() => removeFromCart(String(book.id))}
                            className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-5 border-t border-border space-y-3 bg-card/50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal ({cartCount} items)</span>
                <span className="font-bold text-lg">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Shipping</span>
                <span className="text-emerald-500 font-medium">Calculated at checkout</span>
              </div>
              <Button variant="gradient" className="w-full gap-2 h-11 text-sm font-semibold" asChild>
                <Link href="/dashboard/cart">
                  <CreditCard className="w-4 h-4" /> Proceed to Checkout
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={clearCart} className="w-full text-muted-foreground text-xs">
                Clear cart
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
