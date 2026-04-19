import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const name =
      `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() ||
      clerkUser.emailAddresses[0]?.emailAddress?.split("@")[0] ||
      "Anonymous";
    const email = clerkUser.emailAddresses[0]?.emailAddress ?? null;
    const avatarUrl = clerkUser.imageUrl ?? null;

    // Upsert user
    await query(
      `INSERT INTO users (clerk_id, name, email, avatar_url, role, is_active)
       VALUES (?, ?, ?, ?, 'user', 1)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         email = VALUES(email),
         avatar_url = VALUES(avatar_url)`,
      [userId, name, email, avatarUrl]
    );

    const rows = await query<{
      id: number; clerk_id: string; name: string; email: string;
      avatar_url: string; role: string; is_active: number; created_at: string;
    }[]>(
      "SELECT * FROM users WHERE clerk_id = ?",
      [userId]
    );

    return NextResponse.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error("[/api/users/sync]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
