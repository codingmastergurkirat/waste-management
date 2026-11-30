import { NextResponse } from "next/server";
import { getCurrentAppUser } from "@/lib/clerk/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { appUser, role, clerkUser } = await getCurrentAppUser();

    if (!clerkUser) {
      return NextResponse.json({ authenticated: false, user: null, role: null }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: appUser,
      role,
    });
  } catch (error) {
    console.error("Error in clerk sync API:", error);
    return NextResponse.json({ error: "Failed to sync user" }, { status: 500 });
  }
}
