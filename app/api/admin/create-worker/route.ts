import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { role } = await getCurrentAppUser();

    if (role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Administrator privileges required." },
        { status: 403 }
      );
    }

    const { full_name, email, password } = await req.json();

    if (!full_name || !email || !password) {
      return NextResponse.json(
        { error: "Full name, email address, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    // Split name for Clerk
    const nameParts = full_name.trim().split(" ");
    const firstName = nameParts[0] || "Worker";
    const lastName = nameParts.slice(1).join(" ") || "";

    // 1. Create Clerk user account via Clerk Backend API
    const client = await clerkClient();
    let clerkUser;
    try {
      clerkUser = await client.users.createUser({
        emailAddress: [email.trim().toLowerCase()],
        password,
        firstName,
        lastName,
        publicMetadata: {
          role: "worker",
        },
      });

      // Ensure worker account bypasses device trust challenges
      const secretKey = process.env.CLERK_SECRET_KEY;
      if (secretKey) {
        try {
          await fetch(`https://api.clerk.com/v1/users/${clerkUser.id}`, {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${secretKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ bypass_client_trust: true }),
          });
        } catch (patchErr) {
          console.warn("Could not set bypass_client_trust on worker:", patchErr);
        }
      }
    } catch (clerkErr: any) {
      console.error("Clerk user creation error:", clerkErr);
      const message =
        clerkErr.errors?.[0]?.longMessage ||
        clerkErr.errors?.[0]?.message ||
        clerkErr.message ||
        "Failed to create worker account in Clerk.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    // 2. Insert worker into Supabase public.users
    const supabase = getServiceSupabase();
    const { data: dbUser, error: dbError } = await supabase
      .from("users")
      .upsert(
        {
          clerk_id: clerkUser.id,
          full_name: full_name.trim(),
          email: email.trim().toLowerCase(),
          role: "worker",
        },
        { onConflict: "clerk_id" }
      )
      .select("*")
      .single();

    if (dbError) {
      console.error("Supabase user creation error:", dbError);
      return NextResponse.json(
        { error: "Worker created in Clerk, but database record failed." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      worker: dbUser,
      credentials: {
        email: email.trim().toLowerCase(),
        password,
      },
    });
  } catch (err: any) {
    console.error("Create worker handler error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
