import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { Profile } from "@/types/database.types";

export const metadata: Metadata = {
  title: "Smart Waste Management | Municipal Civic Operations Platform",
  description:
    "Enterprise-grade civic infrastructure connecting citizens and municipal teams for real-time waste reporting, dispatch, and resolution tracking.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch the authenticated user's profile on the server so the Navbar
  // renders the correct state (logged-in vs logged-out) on the very first
  // paint, with no client-side flash.
  let initialProfile: Profile | null = null;

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        initialProfile = data as Profile;
      } else {
        // Profile row missing (trigger may have failed) — build a fallback
        // from the auth user so the Navbar still knows we are logged in.
        initialProfile = {
          id: user.id,
          full_name:
            (user.user_metadata?.full_name as string) ||
            user.email?.split("@")[0] ||
            "User",
          email: user.email || "",
          role: "citizen",
          created_at: user.created_at,
        };
      }
    }
  } catch {
    // If Supabase is unreachable or env vars are missing, fall back to
    // unauthenticated state — the Navbar will recover client-side.
  }

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex flex-col min-h-screen font-sans bg-slate-50 text-slate-900">
        <Navbar initialProfile={initialProfile} />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
