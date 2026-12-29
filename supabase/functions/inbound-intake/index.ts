import {
  corsHeaders,
  createServiceClient,
  jsonResponse,
} from "../_shared/adminAuth.ts";
import {
  escapeHtml,
  renderStudioEmailHtml,
  STUDIO_DEV_EMAILS,
  sendResendEmail,
} from "../_shared/email.ts";

const ALLOWED_PROJECT_TYPES = new Set([
  "new_app",
  "upgrade_redesign",
  "landing_optimization",
  "site_rescue",
  "other",
]);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload = await req.json();

    // Silent honeypot check for automated bots
    if (
      typeof payload.website_hp === "string" &&
      payload.website_hp.trim().length > 0
    ) {
      return jsonResponse({
        success: true,
        message:
          "Inquiry received. Our engineering team will review and reply within 24 hours.",
      });
    }

    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const email =
      typeof payload.email === "string"
        ? payload.email.trim().toLowerCase()
        : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const company_name =
      typeof payload.company_name === "string"
        ? payload.company_name.trim()
        : "";
    const website =
      typeof payload.website === "string" ? payload.website.trim() : "";
    const business_type =
      typeof payload.business_type === "string"
        ? payload.business_type.trim()
        : "Other Commercial";
    const project_type = ALLOWED_PROJECT_TYPES.has(payload.project_type)
      ? payload.project_type
      : "upgrade_redesign";
    const budget_range =
      typeof payload.budget_range === "string" && payload.budget_range.trim()
        ? payload.budget_range.trim()
        : "₹21k–₹30k (Business)";
    const target_timeline =
      typeof payload.target_timeline === "string" &&
      payload.target_timeline.trim()
        ? payload.target_timeline.trim()
        : "Within 1-2 months";
    const scope_details =
      typeof payload.scope_details === "string"
        ? payload.scope_details.trim()
        : "";

    if (
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      company_name.length < 2 ||
      scope_details.length < 15
    ) {
      return jsonResponse(
        {
          success: false,
          error: "Missing or invalid required inquiry fields",
        },
        400,
      );
    }

    const supabase = createServiceClient();

    // 1. Check or upsert client by email
    let clientId: string | null = null;
    const { data: existingClient } = await supabase
      .from("clients")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingClient?.id) {
      clientId = existingClient.id;
      await supabase
        .from("clients")
        .update({
          name,
          phone: phone || null,
          company_name,
          website: website || null,
        })
        .eq("id", clientId);
    } else {
      const { data: newClient, error: clientInsertErr } = await supabase
        .from("clients")
        .insert({
          name,
          email,
          phone: phone || null,
          company_name,
          website: website || null,
        })
        .select("id")
        .single();

      if (clientInsertErr || !newClient) {
        throw new Error(
          clientInsertErr?.message || "Failed to persist client record",
        );
      }
      clientId = newClient.id;
    }

    // 2. Insert inbound inquiry with initial lifecycle status 'request'
    const { data: inquiryData, error: inquiryErr } = await supabase
      .from("inbound_inquiries")
      .insert({
        client_id: clientId,
        business_type,
        project_type,
        budget_range,
        target_timeline,
        scope_details,
        status: "request",
      })
      .select("id")
      .single();

    if (inquiryErr || !inquiryData) {
      throw new Error(
        inquiryErr?.message || "Failed to persist inquiry record",
      );
    }

    const inquiryId = inquiryData.id;

    // 3. Log audit event
    await supabase.from("automation_audit_logs").insert({
      reference_table: "inbound_inquiries",
      reference_id: inquiryId,
      step: "intake_submission",
      status: "success",
      response_payload: { client_email: email, company: company_name },
    });

    // 4. Send Internal Email Alert via Resend (non-blocking for persisted lead)
    try {
      await sendResendEmail({
        to: STUDIO_DEV_EMAILS,
        subject: `New Project Inquiry: ${company_name} (${project_type})`,
        html: renderStudioEmailHtml({
          heading: "New Inbound Inquiry Received",
          bodyHtml: `
            <p><strong>Company:</strong> ${escapeHtml(company_name)}</p>
            <p><strong>Contact:</strong> ${escapeHtml(name)} (&lt;<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>&gt;)</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</p>
            <p><strong>Website:</strong> ${escapeHtml(website || "None")}</p>
            <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 16px 0;" />
            <p><strong>Business Category:</strong> ${escapeHtml(business_type)}</p>
            <p><strong>Project Type:</strong> ${escapeHtml(project_type)}</p>
            <p><strong>Budget Range:</strong> ${escapeHtml(budget_range)}</p>
            <p><strong>Target Timeline:</strong> ${escapeHtml(target_timeline)}</p>
            <p><strong>Scope / Requirements:</strong></p>
            <blockquote style="background-color: #F2E7CB; padding: 12px; border-left: 4px solid #787265; margin: 0 0 16px 0;">
              ${escapeHtml(scope_details)}
            </blockquote>
          `,
          footerNote:
            "LocalHost Studio Inbound Pipeline &bull; Rupam Krishna Bharali &amp; Vikramjit Borah",
        }),
      });
    } catch (emailErr: unknown) {
      const errorMessage =
        emailErr instanceof Error ? emailErr.message : String(emailErr);
      console.warn("Resend internal alert warning:", errorMessage);
      await supabase.from("automation_audit_logs").insert({
        reference_table: "inbound_inquiries",
        reference_id: inquiryId,
        step: "intake_alert_email",
        status: "failed",
        response_payload: {
          client_email: email,
          company: company_name,
          error: errorMessage,
        },
      });
    }

    return jsonResponse({
      success: true,
      inquiryId,
      message:
        "Inquiry received. Our engineering team will review and reply within 24 hours.",
    });
  } catch (err: unknown) {
    console.error("Inbound intake error:", err);
    return jsonResponse(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to process inquiry",
      },
      500,
    );
  }
});
