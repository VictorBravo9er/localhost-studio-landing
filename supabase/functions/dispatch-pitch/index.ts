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
    const { pitch_id } = payload;

    if (!pitch_id) {
      return new Response(
        JSON.stringify({ success: false, error: "pitch_id is required" }),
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

    // 1. Fetch pitch & lead
    const { data: pitch, error: pitchErr } = await supabase
      .from("outbound_pitches")
      .select("*, lead:outbound_leads(*)")
      .eq("id", pitch_id)
      .single();

    if (pitchErr || !pitch || !pitch.lead) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Pitch or lead target not found",
        }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const targetEmail = pitch.lead.contact_email;
    if (!targetEmail) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Lead has no contact email on record",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // 2. Dispatch email via Resend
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
          to: [targetEmail],
          replyTo: RV_DEV_EMAILS[0],
          subject: pitch.subject,
          html: `
            <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
              <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583; white-space: pre-line;">
                ${pitch.body}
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
        `[SIMULATED EMAIL] Pitch dispatched to ${targetEmail}: "${pitch.subject}"`,
      );
      emailId = `simulated-${Date.now()}`;
    }

    // 3. Update records
    await supabase
      .from("outbound_pitches")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
      })
      .eq("id", pitch.id);

    await supabase
      .from("outbound_leads")
      .update({ status: "sent" })
      .eq("id", pitch.lead_id);

    await supabase.from("automation_audit_logs").insert({
      pipeline_scene: "scene_2_outbound",
      reference_id: pitch.id,
      step: "outbound_pitch_dispatched",
      status: "success",
      response_payload: {
        email: targetEmail,
        subject: pitch.subject,
        email_id: emailId,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: `Pitch successfully sent to ${targetEmail}`,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err: unknown) {
    console.error("Dispatch outbound pitch error:", err);
    return new Response(
      JSON.stringify({
        success: false,
        error: err instanceof Error ? err.message : "Failed to dispatch email",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
