import { corsHeaders, createServiceClient } from "../_shared/adminAuth.ts";

const STUDIO_DEV_EMAILS = [
  "ricksnap@localhoststudio.app",
  "victorbravo9er@localhoststudio.app",
  "hello@localhoststudio.app",
];
const STUDIO_SENDER_EMAIL =
  Deno.env.get("RV_SENDER_EMAIL") || "onboarding@resend.dev";

const ALLOWED_PROJECT_TYPES = new Set([
  "new_app",
  "upgrade_redesign",
  "landing_optimization",
  "site_rescue",
]);

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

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
      return new Response(
        JSON.stringify({
          success: true,
          message:
            "Inquiry received. Our engineering team will review and reply within 24 hours.",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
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
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing or invalid required inquiry fields",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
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
      pipeline_scene: "scene_1_inbound",
      reference_id: inquiryId,
      step: "intake_submission",
      status: "success",
      response_payload: { client_email: email, company: company_name },
    });

    // 4. Send Internal Email Alert via Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (resendApiKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: STUDIO_SENDER_EMAIL,
            to: STUDIO_DEV_EMAILS,
            subject: `New Project Inquiry: ${company_name} (${project_type})`,
            html: `
              <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
                <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583;">
                  <h2 style="color: #4F4B42; margin-top: 0;">New Inbound Inquiry Received</h2>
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
                </div>
                <p style="font-size: 12px; color: #787265; margin-top: 16px; text-align: center;">
                  LocalHost Studio Inbound Pipeline &bull; RickSnap &amp; VictorBravo9er
                </p>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.warn("Resend internal alert warning:", emailErr);
      }
    } else {
      console.log(
        `[SIMULATED EMAIL] Internal alert sent to Devs for ${company_name} (${email})`,
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        inquiryId,
        message:
          "Inquiry received. Our engineering team will review and reply within 24 hours.",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (err: unknown) {
    console.error("Inbound intake error:", err);
    return new Response(
      JSON.stringify({
        success: false,
        error: err instanceof Error ? err.message : "Failed to process inquiry",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
