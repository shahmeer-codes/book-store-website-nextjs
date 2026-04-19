"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils/formatDate";
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, ArrowLeft, Package } from "lucide-react";
import toast from "react-hot-toast";

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-2xl md:text-3xl flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-amber-500" /> Shopping Cart
          {cartCount > 0 && <Badge variant="secondary">{cartCount} items</Badge>}
        </h1>
        {cartItems.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart} className="text-muted-foreground hover:text-destructive text-xs">
            Clear all
          </Button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-border rounded-2xl">
          <ShoppingCart className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="font-semibold text-xl mb-2">Your cart is empty</h3>
          <p className="text-muted-foreground text-sm mb-6">Browse books and add them to your cart</p>
          <Button variant="gradient" asChild><Link href="/books">Browse Books</Link></Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {cartItems.map(({ book, quantity }) => (
              <Card key={book.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative w-16 h-20 rounded-lg overflow-hidden shrink-0">
                      <Image src={book.coverImage} alt={book.title} fill className="object-cover" sizes="64px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm line-clamp-1">{book.title}</h3>
                          <p className="text-xs text-muted-foreground">{book.author}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Package className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Physical Book</span>
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(book.id)} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden">
                          <button onClick={() => updateQuantity(book.id, quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                          <button onClick={() => updateQuantity(book.id, quantity + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-sm">{formatPrice(book.price * quantity)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader><CardTitle className="text-base">Order Summary</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({cartCount} items)</span>
                  <span className="font-medium">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-emerald-500 font-medium">Calculated at checkout</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-lg">{formatPrice(cartTotal)}</span>
                </div>
                <Button
                  variant="gradient"
                  className="w-full gap-2 h-11 font-semibold"
                  onClick={() => toast("Checkout coming soon — connect to your payment provider!", { icon: "💳" })}
                >
                  <CreditCard className="w-4 h-4" /> Checkout (Coming Soon)
                </Button>
                <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground" asChild>
                  <Link href="/books"><ArrowLeft className="w-3.5 h-3.5 mr-1" /> Continue Shopping</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
