import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

// PATCH /api/notifications/read — mark one or all notifications as read
export async function PATCH(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const dbUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE clerk_id = ?", [userId]
    );
    if (!dbUser[0]) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const notifId = searchParams.get("id");

    if (notifId) {
      // Mark single notification as read
      await query(
        "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
        [notifId, dbUser[0].id]
      );
    } else {
      // Mark all as read
      await query(
        "UPDATE notifications SET is_read = 1 WHERE user_id = ?",
        [dbUser[0].id]
      );
    }

    return NextResponse.json({ success: true, message: "Marked as read" });
  } catch (err) {
    console.error("[PATCH /api/notifications/read]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
