import { supabase } from "@/lib/supabase/client";
import {
  type DevReplyInput,
  DevReplySchema,
  type InboundIntakeInput,
  InboundIntakeSchema,
} from "@/lib/validations/schemas";

export async function submitInboundIntakeAction(formData: InboundIntakeInput) {
  try {
    const validated = InboundIntakeSchema.parse(formData);

    // Try invoking Supabase Edge Function first
    const { data: fnData, error: fnError } = await supabase.functions.invoke(
      "inbound-intake",
      {
        body: validated,
      },
    );

    if (!fnError && fnData?.success) {
      return fnData;
    }

    // Direct database fallback if Edge Function is offline or encounters error
    console.warn(
      "Edge function unreachable or returned error, falling back to direct database insert:",
      fnError,
    );

    let clientId: string | null = null;
    const { data: existingClient } = await supabase
      .from("clients")
      .select("id")
      .eq("email", validated.email)
      .maybeSingle();

    if (existingClient?.id) {
      clientId = existingClient.id;
    } else {
      const { data: newClient, error: clientInsertErr } = await supabase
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
        throw new Error(
          clientInsertErr?.message || "Failed to persist client record",
        );
      }
      clientId = newClient.id;
    }

    const { data: inquiryData, error: inquiryErr } = await supabase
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
      throw new Error(
        inquiryErr?.message || "Failed to persist inquiry record",
      );
    }

    await supabase.from("automation_audit_logs").insert({
      pipeline_scene: "scene_1_inbound",
      reference_id: inquiryData.id,
      step: "intake_submission_direct",
      status: "success",
      response_payload: {
        client_email: validated.email,
        company: validated.company_name,
      },
    });

    return {
      success: true,
      inquiryId: inquiryData.id,
      message:
        "Inquiry received. Our engineering team will review and reply within 24 hours.",
    };
  } catch (error: unknown) {
    console.error("submitInboundIntakeAction error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to process inquiry",
    };
  }
}

export async function sendDevReplyAction(payload: DevReplyInput) {
  try {
    const validated = DevReplySchema.parse(payload);

    // Try invoking Edge Function for Resend dispatch
    const { data: fnData, error: fnError } = await supabase.functions.invoke(
      "send-dev-reply",
      {
        body: validated,
      },
    );

    if (!fnError && fnData?.success) {
      return fnData;
    }

    console.warn(
      "send-dev-reply function warning, falling back to direct update:",
      fnError,
    );

    // Direct database update fallback
    await supabase
      .from("inbound_inquiries")
      .update({
        status: "replied",
        replied_at: new Date().toISOString(),
        reply_email_subject: validated.subject,
        reply_email_body: validated.body,
      })
      .eq("id", validated.inquiry_id);

    return { success: true, message: "Reply logged successfully in database." };
  } catch (err: unknown) {
    console.error("sendDevReplyAction error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to dispatch reply",
    };
  }
}

export async function getInboundInquiriesAction() {
  try {
    const { data, error } = await supabase
      .from("inbound_inquiries")
      .select("*, client:clients(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch inbound inquiries error:", error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: data || [] };
  } catch (err: unknown) {
    console.error("Get inbound inquiries error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to query inquiries",
      data: [],
    };
  }
}
