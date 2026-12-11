import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

export interface VerifiedAdminDev {
  userId: string;
  email: string;
  devName: string;
  supabaseAdmin: SupabaseClient;
}

const DEV_DISPLAY_NAMES: Record<string, string> = {
  "ricksnap@localhoststudio.app": "RickSnap",
  "victorbravo9er@localhoststudio.app": "VictorBravo9er",
};

export function createServiceClient(): SupabaseClient {
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "http://api-gw:8000";
  const supabaseServiceKey =
    Deno.env.get("SUPABASE_SECRET_KEY") ||
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
    "";

  if (!supabaseServiceKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY");
  }

  return createClient(supabaseUrl, supabaseServiceKey);
}

export async function requireAdminDev(
  req: Request,
): Promise<
  | { dev: VerifiedAdminDev; errorResponse?: never }
  | { dev?: never; errorResponse: Response }
> {
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    return {
      errorResponse: new Response(
        JSON.stringify({
          success: false,
          error: "Missing authorization token",
        }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      ),
    };
  }

  const supabaseAdmin = createServiceClient();
  const {
    data: { user },
    error: authError,
  } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user || !user.email) {
    return {
      errorResponse: new Response(
        JSON.stringify({ success: false, error: "Invalid or expired session" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      ),
    };
  }

  const emailLower = user.email.toLowerCase();
  const hasAppRole = user.app_metadata?.role === "admin_user";

  let hasTableRole = false;
  if (!hasAppRole) {
    const { data: roleRow } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin_user")
      .maybeSingle();
    hasTableRole = Boolean(roleRow);
  }

  if (!hasAppRole && !hasTableRole) {
    return {
      errorResponse: new Response(
        JSON.stringify({ success: false, error: "Admin privileges required" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      ),
    };
  }

  const devName =
    DEV_DISPLAY_NAMES[emailLower] ||
    (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
    emailLower;

  return {
    dev: {
      userId: user.id,
      email: emailLower,
      devName,
      supabaseAdmin,
    },
  };
}
