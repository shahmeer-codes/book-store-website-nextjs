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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
      )}

      {/* Drawer */}
      <div className={cn(
        "fixed right-0 top-0 h-full w-full max-w-md z-50 bg-background border-l border-border shadow-2xl flex flex-col transition-transform duration-300",
        isCartOpen ? "translate-x-0" : "translate-x-full"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-lg">Shopping Cart</h2>
            {cartCount > 0 && (
              <span className="bg-primary text-primary-foreground text-xs font-bold rounded-full px-2 py-0.5">{cartCount}</span>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsCartOpen(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Items */}
        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
            <ShoppingCart className="w-16 h-16 text-muted-foreground/30" />
            <p className="text-muted-foreground font-medium">Your cart is empty</p>
            <p className="text-sm text-muted-foreground/70">Browse our books and add some to your cart</p>
            <Button variant="gradient" onClick={() => setIsCartOpen(false)} asChild>
              <Link href="/books">Browse Books <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-5">
              <div className="space-y-4">
                {cartItems.map(({ book, quantity }) => (
                  <div key={book.id} className="flex gap-3 p-3 rounded-xl border border-border bg-card/50">
                    <div className="relative w-16 h-20 rounded-lg overflow-hidden shrink-0">
                      <Image src={book.coverImage} alt={book.title} fill className="object-cover" sizes="64px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold line-clamp-2 mb-1">{book.title}</p>
                      <p className="text-xs text-muted-foreground mb-2">{book.author}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden">
                          <button onClick={() => updateQuantity(book.id, quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                          <button onClick={() => updateQuantity(book.id, quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{formatPrice(book.price * quantity)}</span>
                          <button onClick={() => removeFromCart(book.id)} className="text-muted-foreground hover:text-destructive transition-colors">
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
            <div className="p-5 border-t border-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal ({cartCount} items)</span>
                <span className="font-bold text-lg">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Shipping</span>
                <span className="text-emerald-500 font-medium">Calculated at checkout</span>
              </div>
              <Button variant="gradient" className="w-full gap-2 h-12 text-base font-semibold" asChild>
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
