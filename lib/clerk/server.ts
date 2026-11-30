import { auth, currentUser } from "@clerk/nextjs/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { User, UserRole } from "@/types/database.types";

/**
 * Retrieves the current authenticated user from Clerk and pairs it with
 * their record from the Supabase public.users table.
 * If the user exists in Clerk but not yet in Supabase, this function auto-syncs them.
 */
export async function getCurrentAppUser(): Promise<{
  clerkUser: Awaited<ReturnType<typeof currentUser>>;
  appUser: User | null;
  role: UserRole;
}> {
  const { userId } = await auth();
  if (!userId) {
    return { clerkUser: null, appUser: null, role: "citizen" };
  }

  const clerkUser = await currentUser();
  const supabase = getServiceSupabase();

  // 1. Try to find user in database by clerk_id
  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("clerk_id", userId)
    .single();

  if (existingUser) {
    return {
      clerkUser,
      appUser: existingUser as User,
      role: (existingUser as User).role,
    };
  }

  // 2. If user exists in Clerk but not yet in Supabase, auto-sync them now
  if (clerkUser) {
    const fullName =
      clerkUser.fullName ||
      `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
      clerkUser.emailAddresses[0]?.emailAddress?.split("@")[0] ||
      "Citizen";
    const email = clerkUser.emailAddresses[0]?.emailAddress || "";

    // Check if role was set in Clerk publicMetadata (e.g. for admin or worker)
    const metadataRole = (clerkUser.publicMetadata?.role as UserRole) || "citizen";

    const { data: newUser, error } = await supabase
      .from("users")
      .upsert(
        {
          clerk_id: userId,
          full_name: fullName,
          email,
          role: metadataRole,
        },
        { onConflict: "clerk_id" }
      )
      .select("*")
      .single();

    if (!error && newUser) {
      return {
        clerkUser,
        appUser: newUser as User,
        role: (newUser as User).role,
      };
    }
  }

  return { clerkUser, appUser: null, role: "citizen" };
}
