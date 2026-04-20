import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-service";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await query<any[]>("SELECT id, name, email, role, avatar_url FROM users WHERE id = ?", [session.userId]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: users[0] });
  } catch (err: any) {
    console.error("Auth me error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { name, avatar_url } = await req.json();

    // Only update what is provided
    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push("name = ?");
      values.push(name);
    }
    if (avatar_url !== undefined) {
      updates.push("avatar_url = ?");
      values.push(avatar_url);
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: true, message: "No changes requested" });
    }

    values.push(session.userId);
    await query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    return NextResponse.json({ success: true, message: "Profile updated successfully" });
  } catch (err) {
    console.error("[PATCH /api/auth/me]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
