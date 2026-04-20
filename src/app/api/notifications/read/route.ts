import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// PATCH /api/notifications/read — mark one or all notifications as read
export async function PATCH(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const notifId = searchParams.get("id");

    if (notifId) {
      // Mark single notification as read
      await query(
        "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
        [notifId, session.userId]
      );
    } else {
      // Mark all as read
      await query(
        "UPDATE notifications SET is_read = 1 WHERE user_id = ?",
        [session.userId]
      );
    }

    return NextResponse.json({ success: true, message: "Marked as read" });
  } catch (err) {
    console.error("[PATCH /api/notifications/read]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
