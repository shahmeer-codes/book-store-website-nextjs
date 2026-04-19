"use client";
import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import api from "@/services/api";

/**
 * Syncs the current Clerk user into the MySQL database.
 * Call this once inside the dashboard layout.
 * Returns the DB user object (or null if not authenticated).
 */
export function useUserSync() {
  const { isSignedIn, isLoaded } = useUser();
  const hasSynced = useRef(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || hasSynced.current) return;

    hasSynced.current = true;
    api.post("/users/sync").catch((err) => {
      console.warn("User sync failed:", err?.response?.data?.error ?? err.message);
    });
  }, [isLoaded, isSignedIn]);
}
