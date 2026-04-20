import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifyPassword, signToken, setAuthCookie } from "@/lib/auth-service";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Find user
    const users = await query<any[]>("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const user = users[0];

    // Verify password
    if (!user.password) {
      return NextResponse.json({ error: "This account was created with a different method. Please use that instead." }, { status: 401 });
    }

    const isCorrect = await verifyPassword(password, user.password);
    if (!isCorrect) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Generate token
    const token = await signToken({ userId: user.id, email: user.email, role: user.role });

    // Set cookie
    await setAuthCookie(token);

    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar_url: user.avatar_url },
    });
  } catch (err: any) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
