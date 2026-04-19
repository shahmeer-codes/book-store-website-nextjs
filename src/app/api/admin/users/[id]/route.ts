import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "@/lib/db";

function isAdmin(sessionClaims: unknown) {
  return (sessionClaims as { metadata?: { role?: string } })?.metadata?.role === "admin";
}

// PATCH /api/admin/users/[id] — update role
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId, sessionClaims } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (!isAdmin(sessionClaims)) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const { role, isActive } = body;

    const allowedRoles = ["user", "store_owner", "admin"];
    if (role && !allowedRoles.includes(role)) {
      return NextResponse.json({ success: false, error: "Invalid role" }, { status: 400 });
    }

    const updates: string[] = [];
    const vals: unknown[] = [];
    if (role !== undefined) { updates.push("role = ?"); vals.push(role); }
    if (isActive !== undefined) { updates.push("is_active = ?"); vals.push(isActive ? 1 : 0); }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: "Nothing to update" }, { status: 400 });
    }

    vals.push(id);
    await query(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`, vals);

    const updated = await query<unknown[]>("SELECT * FROM users WHERE id = ?", [id]);
    return NextResponse.json({ success: true, data: (updated as unknown[])[0] });
  } catch (err) {
    console.error("[PATCH /api/admin/users/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/admin/users/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId, sessionClaims } = await auth();
    if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (!isAdmin(sessionClaims)) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

    const user = await query<{ id: number }[]>("SELECT id FROM users WHERE id = ?", [id]);
    if (!user[0]) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    await query("DELETE FROM users WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "User deleted" });
  } catch (err) {
    console.error("[DELETE /api/admin/users/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
