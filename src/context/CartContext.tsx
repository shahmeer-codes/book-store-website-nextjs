"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";
import { Book } from "@/services/bookService";
import toast from "react-hot-toast";

interface CartItem {
  book: Book;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (book: Book) => void;
  removeFromCart: (bookId: string) => void;
  updateQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (bookId: string) => boolean;
  cartTotal: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (book: Book) => {
    let alreadyInCart = false;
    setCartItems(prev => {
      const existing = prev.find(i => i.book.id === book.id);
      if (existing) {
        alreadyInCart = true;
        return prev.map(i => i.book.id === book.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { book, quantity: 1 }];
    });

    if (alreadyInCart) {
      toast.success("Quantity updated!");
    } else {
      toast.success(`"${book.title}" added to cart`);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (bookId: string) => {
    setCartItems(prev => prev.filter(i => i.book.id !== bookId));
    toast("Removed from cart", { icon: "🗑️" });
  };

  const updateQuantity = (bookId: string, quantity: number) => {
    if (quantity < 1) { removeFromCart(bookId); return; }
    setCartItems(prev => prev.map(i => i.book.id === bookId ? { ...i, quantity } : i));
  };

  const clearCart = () => setCartItems([]);
  const isInCart = (bookId: string) => cartItems.some(i => i.book.id === bookId);
  const cartTotal = cartItems.reduce((sum, i) => sum + i.book.price * i.quantity, 0);
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, isInCart, cartTotal, cartCount, isCartOpen, setIsCartOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
