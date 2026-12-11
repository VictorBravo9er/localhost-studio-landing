import { corsHeaders, requireAdminDev } from "../_shared/adminAuth.ts";

const STUDIO_DEV_EMAILS = [
  "ricksnap@localhoststudio.app",
  "victorbravo9er@localhoststudio.app",
  "hello@localhoststudio.app",
];
const STUDIO_SENDER_EMAIL =
  Deno.env.get("RV_SENDER_EMAIL") || "onboarding@resend.dev";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const auth = await requireAdminDev(req);
    if (auth.errorResponse) {
      return auth.errorResponse;
    }
    const { dev } = auth;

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

    const supabase = dev.supabaseAdmin;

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
          from: STUDIO_SENDER_EMAIL,
          to: [targetEmail],
          replyTo: STUDIO_DEV_EMAILS[2],
          subject: pitch.subject,
          html: `
            <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
              <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583; white-space: pre-line;">
                ${pitch.body}
                <br/><br/>
                <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 20px 0;" />
                <p style="margin: 0; font-size: 14px; font-weight: bold; color: #4F4B42;">RickSnap &amp; VictorBravo9er</p>
                <p style="margin: 0; font-size: 13px; color: #787265;">Partners &amp; Engineers &bull; LocalHost Studio (<a href="https://localhoststudio.app" style="color: #4F4B42;">localhoststudio.app</a>)</p>
              </div>
            </div>
          `,
        }),
      });
      const resData = await res.json();
      emailId = resData?.id || null;
    } else {
      console.log(
        `[SIMULATED EMAIL] Pitch (${dev.devName}) dispatched to ${targetEmail}: "${pitch.subject}"`,
      );
      emailId = `simulated-${Date.now()}`;
    }

    // 3. Update records with dev attribution
    const nowIso = new Date().toISOString();
    await supabase
      .from("outbound_pitches")
      .update({
        status: "sent",
        sent_at: nowIso,
        dispatched_by: dev.devName,
        approved_by: pitch.approved_by || dev.devName,
        approved_at: pitch.approved_at || nowIso,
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
        dispatched_by: dev.devName,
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
