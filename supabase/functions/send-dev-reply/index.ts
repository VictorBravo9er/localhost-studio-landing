import { createClient } from "jsr:@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const RV_DEV_EMAILS = [
  "ricksnap@rvstudio.site",
  "victorbravo9er@rvstudio.site",
  "contact@rvstudio.site",
];
const RV_SENDER_EMAIL =
  Deno.env.get("RV_SENDER_EMAIL") || "onboarding@resend.dev";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const { inquiry_id, client_email, subject, body } = payload;

    if (!inquiry_id || !client_email || !subject || !body) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing required fields for reply",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "http://api-gw:8000";
    const supabaseServiceKey =
      Deno.env.get("SUPABASE_SECRET_KEY") ||
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
      "";

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Dispatch reply via Resend to Client
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    let emailId: string | null = null;

    if (resendApiKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: RV_SENDER_EMAIL,
          to: [client_email],
          replyTo: RV_DEV_EMAILS[0],
          subject: subject,
          html: `
            <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
              <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583; white-space: pre-line;">
                ${body}
                <br/><br/>
                <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 20px 0;" />
                <p style="margin: 0; font-size: 14px; font-weight: bold; color: #4F4B42;">RickSnap &amp; VictorBravo9er</p>
                <p style="margin: 0; font-size: 13px; color: #787265;">Partners &amp; Engineers &bull; R&amp;V Studio (<a href="https://rvstudio.site" style="color: #4F4B42;">rvstudio.site</a>)</p>
              </div>
            </div>
          `,
        }),
      });
      const resData = await res.json();
      emailId = resData?.id || null;
    } else {
      console.log(
        `[SIMULATED EMAIL] Dev reply dispatched to ${client_email}: "${subject}"`,
      );
      emailId = `simulated-${Date.now()}`;
    }

    // 2. Update Supabase inquiry record
    await supabase
      .from("inbound_inquiries")
      .update({
        status: "replied",
        replied_at: new Date().toISOString(),
        reply_email_subject: subject,
        reply_email_body: body,
      })
      .eq("id", inquiry_id);

    // 3. Log audit event
    await supabase.from("automation_audit_logs").insert({
      pipeline_scene: "scene_1_inbound",
      reference_id: inquiry_id,
      step: "dev_reply_dispatched",
      status: "success",
      response_payload: { client_email, email_id: emailId },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Reply dispatched to client successfully.",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err: unknown) {
    console.error("Send dev reply error:", err);
    return new Response(
      JSON.stringify({
        success: false,
        error: err instanceof Error ? err.message : "Failed to dispatch reply",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
