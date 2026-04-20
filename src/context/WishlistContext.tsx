"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { getWishlist, addToWishlist as apiAdd, removeFromWishlist as apiRemove } from "@/services/wishlistService";
import type { Book } from "@/services/bookService";
import toast from "react-hot-toast";

// Extend Book with a wishlistId for deletion tracking
type WishlistBook = Book & { wishlistId?: number };

interface WishlistContextType {
  wishlist: WishlistBook[];
  addToWishlist: (book: Book) => Promise<void>;
  removeFromWishlist: (bookId: string) => Promise<void>;
  isInWishlist: (bookId: string) => boolean;
  clearWishlist: () => void;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const isSignedIn = !!user;
  const isLoaded = !authLoading;
  const [wishlist, setWishlist] = useState<WishlistBook[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch from API when user is signed in
  const fetchWishlist = useCallback(async () => {
    if (!isSignedIn) { setWishlist([]); return; }
    try {
      setLoading(true);
      const items = await getWishlist();
      setWishlist(items as WishlistBook[]);
    } catch {
      // Not signed in or API error — silently ignore
    } finally {
      setLoading(false);
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (isLoaded) fetchWishlist();
  }, [isLoaded, fetchWishlist]);

  const addToWishlist = async (book: Book) => {
    if (!isSignedIn) {
      toast.error("Sign in to save books to your wishlist");
      return;
    }
    // Optimistic update
    const bookId = String(book.id);
    if (wishlist.some(b => String(b.id) === bookId)) return;
    setWishlist(prev => [...prev, book as WishlistBook]);
    try {
      const result = await apiAdd(book.id);
      // Store the wishlistId for future deletion
      setWishlist(prev =>
        prev.map(b => String(b.id) === bookId ? { ...b, wishlistId: result.id } : b)
      );
      toast.success("Added to wishlist ❤️");
    } catch {
      setWishlist(prev => prev.filter(b => String(b.id) !== bookId));
      toast.error("Failed to add to wishlist");
    }
  };

  const removeFromWishlist = async (bookId: string) => {
    const item = wishlist.find(b => String(b.id) === bookId);
    if (!item) return;
    // Optimistic update
    setWishlist(prev => prev.filter(b => String(b.id) !== bookId));
    try {
      const wishlistId = (item as WishlistBook).wishlistId;
      if (wishlistId) await apiRemove(wishlistId);
      toast("Removed from wishlist", { icon: "🗑️" });
    } catch {
      setWishlist(prev => [...prev, item]);
      toast.error("Failed to remove from wishlist");
    }
  };

  const isInWishlist = (bookId: string) => wishlist.some(b => String(b.id) === bookId);
  const clearWishlist = () => setWishlist([]);

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist, clearWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
