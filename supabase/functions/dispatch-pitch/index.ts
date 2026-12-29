import {
  corsHeaders,
  jsonResponse,
  requireAdminDev,
} from "../_shared/adminAuth.ts";
import {
  escapeHtml,
  renderStudioEmailHtml,
  STUDIO_EMAIL_SIGNATURE_HTML,
  STUDIO_REPLY_TO_EMAIL,
  sendResendEmail,
} from "../_shared/email.ts";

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
      return jsonResponse(
        { success: false, error: "pitch_id is required" },
        400,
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
      return jsonResponse(
        {
          success: false,
          error: "Pitch or lead target not found",
        },
        404,
      );
    }

    const targetEmail = pitch.lead.contact_email;
    if (!targetEmail) {
      return jsonResponse(
        {
          success: false,
          error: "Lead has no contact email on record",
        },
        400,
      );
    }

    // 2. Dispatch email via Resend before mutating pitch/lead status
    let emailId: string;
    try {
      const sent = await sendResendEmail({
        to: [targetEmail],
        replyTo: STUDIO_REPLY_TO_EMAIL,
        subject: pitch.subject,
        html: renderStudioEmailHtml({
          bodyHtml: `<div style="white-space: pre-line;">${escapeHtml(String(pitch.body))}</div>${STUDIO_EMAIL_SIGNATURE_HTML}`,
        }),
      });
      emailId = sent.emailId;
    } catch (emailErr: unknown) {
      const errorMessage =
        emailErr instanceof Error ? emailErr.message : "Email delivery failed";
      await supabase
        .from("outbound_pitches")
        .update({ error_message: errorMessage })
        .eq("id", pitch.id);
      await supabase.from("automation_audit_logs").insert({
        reference_table: "outbound_pitches",
        reference_id: pitch.id,
        step: "outbound_pitch_dispatched",
        status: "failed",
        response_payload: {
          email: targetEmail,
          subject: pitch.subject,
          dispatched_by: dev.devName,
          error: errorMessage,
        },
      });
      return jsonResponse({ success: false, error: errorMessage }, 502);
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
        error_message: null,
      })
      .eq("id", pitch.id);

    await supabase
      .from("outbound_leads")
      .update({ status: "sent" })
      .eq("id", pitch.lead_id);

    await supabase.from("automation_audit_logs").insert({
      reference_table: "outbound_pitches",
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

    return jsonResponse({
      success: true,
      message: `Pitch successfully sent to ${targetEmail}`,
    });
  } catch (err: unknown) {
    console.error("Dispatch outbound pitch error:", err);
    return jsonResponse(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to dispatch email",
      },
      500,
    );
  }
});
