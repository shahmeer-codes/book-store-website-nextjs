import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// GET /api/notifications — authenticated user's notifications (last 50)
// Schema: notifications(id, user_id, message, is_read, created_at)
export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const notifications = await query<{
      id: number;
      user_id: number;
      message: string;
      is_read: boolean;
      created_at: string;
    }[]>(
      `SELECT * FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
      [session.userId]
    );

    return NextResponse.json({ success: true, data: notifications });
  } catch (err) {
    console.error("[GET /api/notifications]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/notifications — send a notification to a target DB user
// Body: { userId?: number, message: string }
// Admin can target any userId; regular users can only notify themselves.
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const role = session.role || "user";

    const body = await req.json() as { userId?: number; message?: string };
    const { userId: targetDbUserId, message } = body;

    if (!message?.trim()) {
      return NextResponse.json(
        { success: false, error: "message is required" },
        { status: 400 }
      );
    }

    // Determination logic
    let dbTarget: number;
    if (targetDbUserId && targetDbUserId !== session.userId) {
      // Only admins may send notifications to other users
      if (role !== "admin") {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
      }
      dbTarget = targetDbUserId;
    } else {
      dbTarget = session.userId as number;
    }

    // Verify target user exists
    const targetUser = await query<{ id: number }[]>(
      "SELECT id FROM users WHERE id = ?",
      [dbTarget]
    );
    if (!targetUser[0]) {
      return NextResponse.json(
        { success: false, error: "Target user not found" },
        { status: 404 }
      );
    }

    // Schema: notifications(id, user_id, message, is_read, created_at)
    const result = await query<{ insertId: number }>(
      "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
      [dbTarget, message.trim()]
    );

    const inserted = await query<{
      id: number;
      user_id: number;
      message: string;
      is_read: boolean;
      created_at: string;
    }[]>(
      "SELECT * FROM notifications WHERE id = ?",
      [(result as { insertId: number }).insertId]
    );

    return NextResponse.json({ success: true, data: inserted[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/notifications]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
