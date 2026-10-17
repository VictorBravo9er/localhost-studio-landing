"use server";

import Papa from "papaparse";
import { OutboundLeadCsvSchema, OutboundLeadCsvRow } from "@/lib/validations/schemas";
import { supabaseAdmin } from "@/lib/supabase/client";
import { generateOutboundPitch } from "@/lib/llm/pitch-generator";
import { resend, RV_DEV_EMAILS, RV_SENDER_EMAIL } from "@/lib/email/resend";

export async function parseAndIngestCsvAction(csvContent: string) {
  try {
    const parseResult = Papa.parse<Record<string, any>>(csvContent, {
      header: true,
      skipEmptyLines: true,
    });

    if (parseResult.errors && parseResult.errors.length > 0) {
      console.warn("CSV parse warnings:", parseResult.errors);
    }

    const validLeads: OutboundLeadCsvRow[] = [];
    const invalidRows: any[] = [];

    for (const row of parseResult.data) {
      const result = OutboundLeadCsvSchema.safeParse(row);
      if (result.success) {
        validLeads.push(result.data);
      } else {
        invalidRows.push({ row, errors: result.error.issues });
      }
    }

    if (validLeads.length === 0) {
      return {
        success: false,
        error: "No valid lead records found in CSV",
        invalidRows,
      };
    }

    // Insert into Supabase outbound_leads
    const { data: inserted, error: insertErr } = await supabaseAdmin
      .from("outbound_leads")
      .insert(
        validLeads.map((lead) => ({
          company_name: lead.company_name,
          owner_name: lead.owner_name || null,
          contact_email: lead.contact_email || null,
          contact_phone: lead.contact_phone || null,
          has_website: lead.has_website,
          current_website_url: lead.current_website_url || null,
          business_type: lead.business_type,
          location: lead.location,
          notes_and_pain_points: lead.notes_and_pain_points || null,
          status: "imported",
        }))
      )
      .select("id, company_name");

    await supabaseAdmin.from("automation_audit_logs").insert({
      pipeline_scene: "scene_2_outbound",
      step: "csv_ingestion",
      status: insertErr ? "failed" : "success",
      response_payload: { count: validLeads.length, invalidCount: invalidRows.length },
    });

    return {
      success: true,
      insertedCount: validLeads.length,
      invalidCount: invalidRows.length,
      insertedLeads: inserted || [],
    };
  } catch (err: any) {
    console.error("CSV Ingestion Error:", err);
    return { success: false, error: err.message || "Failed to parse CSV" };
  }
}

export async function generatePitchForLeadAction(leadId: string) {
  try {
    const { data: lead, error: fetchErr } = await supabaseAdmin
      .from("outbound_leads")
      .select("*")
      .eq("id", leadId)
      .single();

    if (fetchErr || !lead) {
      return { success: false, error: "Lead not found" };
    }

    const pitch = await generateOutboundPitch({
      company_name: lead.company_name,
      owner_name: lead.owner_name,
      business_type: lead.business_type,
      location: lead.location,
      has_website: lead.has_website,
      current_website_url: lead.current_website_url,
      notes_and_pain_points: lead.notes_and_pain_points,
    });

    const { data: insertedPitch, error: pitchErr } = await supabaseAdmin
      .from("outbound_pitches")
      .insert({
        lead_id: lead.id,
        llm_model: pitch.model,
        pitch_angle: pitch.pitch_angle,
        subject: pitch.subject,
        body: pitch.body,
        status: "draft",
      })
      .select()
      .single();

    // Update lead status
    await supabaseAdmin
      .from("outbound_leads")
      .update({ status: "pitch_generated" })
      .eq("id", lead.id);

    return { success: true, pitch: insertedPitch || pitch };
  } catch (err: any) {
    console.error("Generate pitch action error:", err);
    return { success: false, error: err.message || "Failed to generate pitch" };
  }
}

export async function dispatchOutboundPitchAction(pitchId: string) {
  try {
    const { data: pitch, error: pitchErr } = await supabaseAdmin
      .from("outbound_pitches")
      .select("*, lead:outbound_leads(*)")
      .eq("id", pitchId)
      .single();

    if (pitchErr || !pitch || !pitch.lead) {
      return { success: false, error: "Pitch or lead target not found" };
    }

    const targetEmail = pitch.lead.contact_email;
    if (!targetEmail) {
      return { success: false, error: "Lead has no contact email on record" };
    }

    // Dispatch email
    const emailResult = await resend.emails.send({
      from: RV_SENDER_EMAIL,
      to: [targetEmail],
      replyTo: RV_DEV_EMAILS[0],
      subject: pitch.subject,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
          <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583; white-space: pre-line;">
            ${pitch.body}
            <br/><br/>
            <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 20px 0;" />
            <p style="margin: 0; font-size: 14px; font-weight: bold; color: #4F4B42;">RickSnap & VictorBravo9er</p>
            <p style="margin: 0; font-size: 13px; color: #787265;">Partners & Engineers &bull; R&V Studio (<a href="https://rvstudio.site" style="color: #4F4B42;">rvstudio.site</a>)</p>
          </div>
        </div>
      `,
    });

    // Update statuses
    await supabaseAdmin
      .from("outbound_pitches")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
      })
      .eq("id", pitch.id);

    await supabaseAdmin
      .from("outbound_leads")
      .update({ status: "sent" })
      .eq("id", pitch.lead_id);

    await supabaseAdmin.from("automation_audit_logs").insert({
      pipeline_scene: "scene_2_outbound",
      reference_id: pitch.id,
      step: "outbound_pitch_dispatched",
      status: "success",
      response_payload: { email: targetEmail, subject: pitch.subject },
    });

    return { success: true, message: `Pitch successfully sent to ${targetEmail}` };
  } catch (err: any) {
    console.error("Dispatch outbound pitch action error:", err);
    return { success: false, error: err.message || "Failed to dispatch email" };
  }
}

export async function getOutboundLeadsAction() {
  try {
    const { data: leads, error } = await supabaseAdmin
      .from("outbound_leads")
      .select("*, pitches:outbound_pitches(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch outbound leads error:", error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: leads || [] };
  } catch (err: any) {
    console.error("Get outbound leads action error:", err);
    return { success: false, error: err.message || "Failed to fetch leads", data: [] };
  }
}

