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
    const { inquiry_id, client_email, subject, body } = payload;

    if (!inquiry_id || !client_email || !subject || !body) {
      return jsonResponse(
        {
          success: false,
          error: "Missing required fields for reply",
        },
        400,
      );
    }

    const supabase = dev.supabaseAdmin;

    // 1. Dispatch reply via Resend before mutating DB status
    let emailId: string;
    try {
      const sent = await sendResendEmail({
        to: [client_email],
        replyTo: STUDIO_REPLY_TO_EMAIL,
        subject,
        html: renderStudioEmailHtml({
          bodyHtml: `<div style="white-space: pre-line;">${escapeHtml(String(body))}</div>${STUDIO_EMAIL_SIGNATURE_HTML}`,
        }),
      });
      emailId = sent.emailId;
    } catch (emailErr: unknown) {
      const errorMessage =
        emailErr instanceof Error ? emailErr.message : "Email delivery failed";
      await supabase.from("automation_audit_logs").insert({
        reference_table: "inbound_inquiries",
        reference_id: inquiry_id,
        step: "dev_reply_dispatched",
        status: "failed",
        response_payload: {
          client_email,
          dispatched_by: dev.devName,
          error: errorMessage,
        },
      });
      return jsonResponse({ success: false, error: errorMessage }, 502);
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
      reference_table: "inbound_inquiries",
      reference_id: inquiry_id,
      step: "dev_reply_dispatched",
      status: "success",
      response_payload: {
        client_email,
        email_id: emailId,
        dispatched_by: dev.devName,
      },
    });

    return jsonResponse({
      success: true,
      message: "Reply dispatched to client successfully.",
    });
  } catch (err: unknown) {
    console.error("Send dev reply error:", err);
    return jsonResponse(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to dispatch reply",
      },
      500,
    );
  }
});
