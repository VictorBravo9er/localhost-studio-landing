"use server";

import { InboundIntakeSchema, InboundIntakeInput, DevReplySchema, DevReplyInput } from "@/lib/validations/schemas";
import { supabaseAdmin } from "@/lib/supabase/client";
import { resend, RV_DEV_EMAILS, RV_SENDER_EMAIL } from "@/lib/email/resend";

export async function submitInboundIntakeAction(formData: InboundIntakeInput) {
  try {
    const validated = InboundIntakeSchema.parse(formData);

    // 1. Check or insert client
    let clientId: string | null = null;
    const { data: existingClient, error: clientFetchErr } = await supabaseAdmin
      .from("clients")
      .select("id")
      .eq("email", validated.email)
      .maybeSingle();

    if (existingClient?.id) {
      clientId = existingClient.id;
    } else {
      const { data: newClient, error: clientInsertErr } = await supabaseAdmin
        .from("clients")
        .insert({
          name: validated.name,
          email: validated.email,
          phone: validated.phone || null,
          company_name: validated.company_name,
          website: validated.website || null,
        })
        .select("id")
        .single();

      if (clientInsertErr || !newClient) {
        throw new Error(clientInsertErr?.message || "Failed to persist client record");
      }
      clientId = newClient.id;
    }

    // 2. Insert inbound inquiry
    const { data: inquiryData, error: inquiryErr } = await supabaseAdmin
      .from("inbound_inquiries")
      .insert({
        client_id: clientId,
        business_type: validated.business_type,
        project_type: validated.project_type,
        budget_range: validated.budget_range,
        target_timeline: validated.target_timeline,
        scope_details: validated.scope_details,
        status: "pending_review",
      })
      .select("id")
      .single();

    if (inquiryErr || !inquiryData) {
      throw new Error(inquiryErr?.message || "Failed to persist inquiry record");
    }

    const inquiryId = inquiryData.id;

    // 3. Log audit event
    await supabaseAdmin.from("automation_audit_logs").insert({
      pipeline_scene: "scene_1_inbound",
      reference_id: inquiryId,
      step: "intake_submission",
      status: "success",
      response_payload: { client_email: validated.email, company: validated.company_name },
    }).select().maybeSingle();

    // 4. Send Internal Email Alert to Developers (RickSnap & VictorBravo9er)
    try {
      await resend.emails.send({
        from: RV_SENDER_EMAIL,
        to: RV_DEV_EMAILS,
        subject: `⚡ New Project Inquiry: ${validated.company_name} (${validated.project_type})`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
            <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583;">
              <h2 style="color: #4F4B42; margin-top: 0;">⚡ New Inbound Inquiry Received</h2>
              <p><strong>Company:</strong> ${validated.company_name}</p>
              <p><strong>Contact:</strong> ${validated.name} (&lt;<a href="mailto:${validated.email}">${validated.email}</a>&gt;)</p>
              <p><strong>Phone:</strong> ${validated.phone || "Not provided"}</p>
              <p><strong>Website:</strong> ${validated.website || "None"}</p>
              <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 16px 0;" />
              <p><strong>Business Category:</strong> ${validated.business_type}</p>
              <p><strong>Project Type:</strong> ${validated.project_type}</p>
              <p><strong>Budget Range:</strong> ${validated.budget_range}</p>
              <p><strong>Target Timeline:</strong> ${validated.target_timeline}</p>
              <p><strong>Scope / Requirements:</strong></p>
              <blockquote style="background-color: #F2E7CB; padding: 12px; border-left: 4px solid #787265; margin: 0 0 16px 0;">
                ${validated.scope_details}
              </blockquote>
              <div style="margin-top: 24px;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/admin" style="background-color: #4F4B42; color: #F2E7CB; padding: 10px 18px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
                  Open Dev Review Portal
                </a>
              </div>
            </div>
            <p style="font-size: 12px; color: #787265; margin-top: 16px; text-align: center;">
              R&V Studio Autonomous Client Pipeline &bull; RickSnap & VictorBravo9er
            </p>
          </div>
        `,
      });
    } catch (mailErr) {
      console.warn("Resend email dispatch warning (check API key):", mailErr);
    }

    return { success: true, inquiryId, message: "Inquiry received. Our engineering team will review and reply within 24 hours." };
  } catch (error: any) {
    console.error("Inbound intake action error:", error);
    return { success: false, error: error.message || "Failed to process inquiry" };
  }
}

export async function sendDevReplyAction(payload: DevReplyInput) {
  try {
    const validated = DevReplySchema.parse(payload);

    // 1. Dispatch reply via Resend to Client
    const emailResult = await resend.emails.send({
      from: RV_SENDER_EMAIL,
      to: [validated.client_email],
      replyTo: RV_DEV_EMAILS[0],
      subject: validated.subject,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
          <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583; white-space: pre-line;">
            ${validated.body}
            <br/><br/>
            <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 20px 0;" />
            <p style="margin: 0; font-size: 14px; font-weight: bold; color: #4F4B42;">RickSnap & VictorBravo9er</p>
            <p style="margin: 0; font-size: 13px; color: #787265;">Partners & Engineers &bull; R&V Studio (<a href="https://rvstudio.site" style="color: #4F4B42;">rvstudio.site</a>)</p>
          </div>
        </div>
      `,
    });

    // 2. Update Supabase inquiry record
    await supabaseAdmin
      .from("inbound_inquiries")
      .update({
        status: "replied",
        replied_at: new Date().toISOString(),
        reply_email_subject: validated.subject,
        reply_email_body: validated.body,
      })
      .eq("id", validated.inquiry_id);

    // 3. Log audit log
    await supabaseAdmin.from("automation_audit_logs").insert({
      pipeline_scene: "scene_1_inbound",
      reference_id: validated.inquiry_id,
      step: "dev_reply_dispatched",
      status: "success",
      response_payload: { client_email: validated.client_email, email_id: (emailResult as any)?.data?.id || null },
    });

    return { success: true, message: "Reply dispatched to client successfully." };
  } catch (err: any) {
    console.error("Send dev reply action error:", err);
    return { success: false, error: err.message || "Failed to dispatch reply" };
  }
}

export async function getInboundInquiriesAction() {
  try {
    const { data, error } = await supabaseAdmin
      .from("inbound_inquiries")
      .select("*, client:clients(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch inbound inquiries error:", error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err: any) {
    console.error("Get inbound inquiries action error:", err);
    return { success: false, error: err.message || "Failed to query inquiries", data: [] };
  }
}

