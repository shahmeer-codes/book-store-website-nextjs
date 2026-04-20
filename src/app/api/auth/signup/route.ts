import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth-service";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if user already exists
    const existingUsers = await query<any[]>("SELECT id FROM users WHERE email = ?", [email]);
    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "User already exists with this email" }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert user
    const result = await query<any>("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [
      name,
      email,
      hashedPassword,
      "user",
    ]);

    const userId = result.insertId;

    // Generate token
    const token = await signToken({ userId, email, role: "user" });

    // Set cookie
    await setAuthCookie(token);

    return NextResponse.json({
      success: true,
      user: { id: userId, name, email, role: "user" },
    });
  } catch (err: any) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
