import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "@/lib/security/env";

let client: SupabaseClient | null | undefined;

/** Server-side only. Returns null when Supabase is not configured so callers can degrade gracefully. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const env = getEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    client = null;
    return client;
  }
  client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
