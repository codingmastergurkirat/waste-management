import { redirect } from "next/navigation";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getRoleRedirectPath } from "@/lib/clerk/roles";

export const dynamic = "force-dynamic";

export default async function AuthRedirectPage() {
  const { appUser, role } = await getCurrentAppUser();

  if (!appUser) {
    redirect("/dashboard");
  }

  const destination = getRoleRedirectPath(role);
  redirect(destination);
}
