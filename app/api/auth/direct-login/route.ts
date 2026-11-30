import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email address and password are required." },
        { status: 400 }
      );
    }

    const client = await clerkClient();
    const normalizedEmail = String(email).trim().toLowerCase();

    // 1. Look up user by email address
    const usersList = await client.users.getUserList({
      emailAddress: [normalizedEmail],
    });

    if (!usersList.data || usersList.data.length === 0) {
      return NextResponse.json(
        { error: "Invalid email address or password. Please try again." },
        { status: 401 }
      );
    }

    const user = usersList.data[0];

    // 2. Verify password directly
    try {
      const verifyResult = await client.users.verifyPassword({
        userId: user.id,
        password: String(password),
      });

      if (!verifyResult.verified) {
        return NextResponse.json(
          { error: "Invalid email address or password. Please try again." },
          { status: 401 }
        );
      }
    } catch (verifyErr: any) {
      console.warn("Password verification failed for user:", user.id);
      return NextResponse.json(
        { error: "Invalid email address or password. Please try again." },
        { status: 401 }
      );
    }

    // 3. Mark bypass_client_trust so the user device trust check does not block future logins
    const secretKey = process.env.CLERK_SECRET_KEY;
    if (secretKey) {
      try {
        await fetch(`https://api.clerk.com/v1/users/${user.id}`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${secretKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ bypass_client_trust: true }),
        });
      } catch (patchErr) {
        console.warn("Could not set bypass_client_trust:", patchErr);
      }
    }

    // 4. Generate single-use sign-in token
    const signInToken = await client.signInTokens.createSignInToken({
      userId: user.id,
    });

    return NextResponse.json({
      success: true,
      token: signInToken.token,
    });
  } catch (err: any) {
    console.error("Direct login handler error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred during sign-in. Please try again." },
      { status: 500 }
    );
  }
}
