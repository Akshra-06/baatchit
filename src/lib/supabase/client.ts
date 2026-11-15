import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

let clientInstance: SupabaseClient<Database> | null = null;

export function getSupabaseCredentials() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (process.env.NEXT_PUBLIC_SUPABASE_ID
      ? `https://${process.env.NEXT_PUBLIC_SUPABASE_ID}.supabase.co`
      : "");

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";

  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseCredentials();
  return Boolean(url && key && !key.includes("your_supabase"));
}

export function createClient(): SupabaseClient<Database> {
  if (clientInstance) {
    return clientInstance;
  }

  const { url, key } = getSupabaseCredentials();

  if (!url || !key) {
    // Return a dummy client or throw warning in development
    if (typeof window !== "undefined") {
      console.warn(
        "Baatchit Supabase credentials missing. Running in demo/offline mode."
      );
    }
  }

  clientInstance = createBrowserClient<Database>(
    url || "https://placeholder.supabase.co",
    key || "placeholder-key"
  );

  return clientInstance;
}

export const supabase = createClient();
