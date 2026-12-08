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
    const {
      name,
      email,
      phone,
      company_name,
      website,
      business_type,
      project_type,
      budget_range,
      target_timeline,
      scope_details,
    } = payload;

    if (!name || !email || !company_name || !scope_details) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing required inquiry fields",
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

    // 1. Check or insert client
    let clientId: string | null = null;
    const { data: existingClient } = await supabase
      .from("clients")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingClient?.id) {
      clientId = existingClient.id;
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

    // 2. Insert inbound inquiry
    const { data: inquiryData, error: inquiryErr } = await supabase
      .from("inbound_inquiries")
      .insert({
        client_id: clientId,
        business_type: business_type || "Other Commercial",
        project_type: project_type || "new_app",
        budget_range: budget_range || "$5k-$10k",
        target_timeline: target_timeline || "Within 1-2 months",
        scope_details,
        status: "pending_review",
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
            from: RV_SENDER_EMAIL,
            to: RV_DEV_EMAILS,
            subject: `⚡ New Project Inquiry: ${company_name} (${project_type})`,
            html: `
              <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
                <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583;">
                  <h2 style="color: #4F4B42; margin-top: 0;">⚡ New Inbound Inquiry Received</h2>
                  <p><strong>Company:</strong> ${company_name}</p>
                  <p><strong>Contact:</strong> ${name} (&lt;<a href="mailto:${email}">${email}</a>&gt;)</p>
                  <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
                  <p><strong>Website:</strong> ${website || "None"}</p>
                  <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 16px 0;" />
                  <p><strong>Business Category:</strong> ${business_type}</p>
                  <p><strong>Project Type:</strong> ${project_type}</p>
                  <p><strong>Budget Range:</strong> ${budget_range}</p>
                  <p><strong>Target Timeline:</strong> ${target_timeline}</p>
                  <p><strong>Scope / Requirements:</strong></p>
                  <blockquote style="background-color: #F2E7CB; padding: 12px; border-left: 4px solid #787265; margin: 0 0 16px 0;">
                    ${scope_details}
                  </blockquote>
                </div>
                <p style="font-size: 12px; color: #787265; margin-top: 16px; text-align: center;">
                  R&V Studio Autonomous Client Pipeline &bull; RickSnap &amp; VictorBravo9er
                </p>
              </div>
            `,
          }),
        });
      } catch (mailErr) {
        console.warn("Resend email dispatch warning:", mailErr);
      }
    } else {
      console.log(
        `[SIMULATED EMAIL] Inbound alert received for ${company_name} (${email})`,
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
  } catch (error: unknown) {
    console.error("Inbound intake error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to process inquiry",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
