import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth-service";

// DELETE /api/wishlist/[id] — remove item from wishlist
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getCurrentUser();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    // Verify the wishlist item belongs to this user
    const item = await query<{ id: number; user_id: number }[]>(
      "SELECT id, user_id FROM wishlist WHERE id = ?", [id]
    );
    if (!item[0]) return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
    if (item[0].user_id !== session.userId) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await query("DELETE FROM wishlist WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "Removed from wishlist" });
  } catch (err) {
    console.error("[DELETE /api/wishlist/[id]]", err);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
