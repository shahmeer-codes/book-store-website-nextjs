import { auth, currentUser } from "@clerk/nextjs/server";
import { query } from "./db";
import { NextResponse } from "next/server";

export interface AuthUser {
  clerkId: string;
  dbUserId: number | null;
  role: string;
  email: string | null;
}

/** Returns clerk userId or throws a 401 NextResponse */
export async function requireAuth(): Promise<{ userId: string; role: string }> {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    throw NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const role = (sessionClaims?.metadata as { role?: string })?.role ?? "user";
  return { userId, role };
}

/** Returns DB user row for the current Clerk session */
export async function getDbUser(clerkId: string) {
  const rows = await query<{ id: number; role: string; store_id?: number }[]>(
    "SELECT id, role FROM users WHERE clerk_id = ?",
    [clerkId]
  );
  return rows[0] ?? null;
}

/** Returns the role from Clerk session claims */
export async function getClerkRole(): Promise<string> {
  const { sessionClaims } = await auth();
  return (sessionClaims?.metadata as { role?: string })?.role ?? "user";
}

/** Throws 403 if role is not admin */
export async function requireAdmin() {
  const role = await getClerkRole();
  if (role !== "admin") {
    throw NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
}
