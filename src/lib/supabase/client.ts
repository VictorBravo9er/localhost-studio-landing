import { createClient } from "@supabase/supabase-js";

// Vite client-side Supabase client
const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string) || "http://localhost:8000";

const supabasePublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string) ||
  "sb_publishable_9_EdjImiuCaerBI5d8t4il_IIBIrlD2";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
