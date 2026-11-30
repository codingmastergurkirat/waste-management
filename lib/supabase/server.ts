import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client for database & storage operations.
 * Uses SUPABASE_SERVICE_ROLE_KEY when available to execute administrative
 * operations, falling back to NEXT_PUBLIC_SUPABASE_ANON_KEY.
 * Auth is delegated exclusively to Clerk.
 */
export function getServiceSupabase() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "placeholder-key";

  return createSupabaseClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

// Alias for existing server components and routes
export const createClient = getServiceSupabase;
