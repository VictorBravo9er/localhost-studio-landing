import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Client-side Supabase client (supports DEV overrides for local dev and standard vars in production)
const supabaseUrl =
  (import.meta.env.VITE_DEV_SUPABASE_URL as string) ||
  (import.meta.env.VITE_SUPABASE_URL as string) ||
  (import.meta.env.SUPABASE_URL as string) ||
  "http://127.0.0.1:54321";

const supabasePublishableKey =
  (import.meta.env.VITE_DEV_SUPABASE_PUBLISHABLE_KEY as string) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) ||
  "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";

export const supabase = createClient<Database>(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  },
);
