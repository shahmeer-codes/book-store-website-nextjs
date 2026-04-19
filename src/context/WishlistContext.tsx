"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";
import { Book } from "@/utils/mockData";

interface WishlistContextType {
  wishlist: Book[];
  addToWishlist: (book: Book) => void;
  removeFromWishlist: (bookId: string) => void;
  isInWishlist: (bookId: string) => boolean;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<Book[]>([]);

  const addToWishlist = (book: Book) => {
    setWishlist(prev => prev.some(b => b.id === book.id) ? prev : [...prev, book]);
  };

  const removeFromWishlist = (bookId: string) => {
    setWishlist(prev => prev.filter(b => b.id !== bookId));
  };

  const isInWishlist = (bookId: string) => wishlist.some(b => b.id === bookId);

  const clearWishlist = () => setWishlist([]);

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, clearWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
