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

    const supabase = dev.supabaseAdmin;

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
          from: STUDIO_SENDER_EMAIL,
          to: [client_email],
          replyTo: STUDIO_DEV_EMAILS[2],
          subject: subject,
          html: `
            <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
              <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583; white-space: pre-line;">
                ${body}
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
        `[SIMULATED EMAIL] Dev reply (${dev.devName}) dispatched to ${client_email}: "${subject}"`,
      );
      emailId = `simulated-${Date.now()}`;
    }

    // 2. Update Supabase inquiry record with dev attribution
    const { error: updateErr } = await supabase
      .from("inbound_inquiries")
      .update({
        status: "replied",
        replied_at: new Date().toISOString(),
        replied_by: dev.devName,
        reviewed_by: dev.devName,
        reply_email_subject: subject,
        reply_email_body: body,
      })
      .eq("id", inquiry_id);

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    // 3. Log audit event
    await supabase.from("automation_audit_logs").insert({
      pipeline_scene: "scene_1_inbound",
      reference_id: inquiry_id,
      step: "dev_reply_dispatched",
      status: "success",
      response_payload: {
        client_email,
        email_id: emailId,
        dispatched_by: dev.devName,
      },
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
