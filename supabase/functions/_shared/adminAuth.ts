import { createClient, type SupabaseClient } from "@supabase/supabase-js";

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
  "rupam.krishna999@gmail.com": "Rupam Krishna Bharali",
  "vikramjitborah@gmail.com": "Vikramjit Borah",
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function createServiceClient(): SupabaseClient {
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "http://api-gw:8000";
  const supabaseServiceKey = (
    Deno.env.get("SUPABASE_SECRET_KEY") ||
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
    ""
  ).trim();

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
      errorResponse: jsonResponse(
        {
          success: false,
          error: "Missing authorization token",
        },
        401,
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
      errorResponse: jsonResponse(
        { success: false, error: "Invalid or expired session" },
        401,
      ),
    };
  }

  const emailLower = user.email.toLowerCase();
  const hasAppRole = user.app_metadata?.role === "admin_user";

  if (!hasAppRole) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: "Admin privileges required" },
        403,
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
