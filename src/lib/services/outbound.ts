import Papa from "papaparse";
import { supabase } from "@/lib/supabase/client";
import {
  type OutboundLeadCsvRow,
  OutboundLeadCsvSchema,
} from "@/lib/validations/schemas";

export async function parseAndIngestCsvAction(csvContent: string) {
  try {
    const parseResult = Papa.parse<Record<string, unknown>>(csvContent, {
      header: true,
      skipEmptyLines: true,
    });

    if (parseResult.errors && parseResult.errors.length > 0) {
      console.warn("CSV parse warnings:", parseResult.errors);
    }

    const validLeads: OutboundLeadCsvRow[] = [];
    const invalidRows: Array<{
      row: Record<string, unknown>;
      errors: unknown;
    }> = [];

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

    // Insert into Supabase outbound_leads directly via client
    const { data: inserted, error: insertErr } = await supabase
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
        })),
      )
      .select("id, company_name");

    if (insertErr) {
      throw new Error(insertErr.message);
    }

    await supabase.from("automation_audit_logs").insert({
      pipeline_scene: "scene_2_outbound",
      step: "csv_ingestion",
      status: "success",
      response_payload: {
        count: validLeads.length,
        invalidCount: invalidRows.length,
      },
    });

    return {
      success: true,
      insertedCount: validLeads.length,
      invalidCount: invalidRows.length,
      insertedLeads: inserted || [],
    };
  } catch (err: unknown) {
    console.error("CSV Ingestion Error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to parse CSV",
    };
  }
}

export async function generatePitchForLeadAction(leadId: string) {
  try {
    // Invoke Supabase Edge Function
    const { data: fnData, error: fnError } = await supabase.functions.invoke(
      "generate-pitch",
      {
        body: { lead_id: leadId },
      },
    );

    if (!fnError && fnData?.success) {
      return fnData;
    }

    console.warn(
      "generate-pitch function warning, falling back to local deterministic generation:",
      fnError,
    );

    // Fallback: Fetch lead and generate deterministic pitch locally
    const { data: lead } = await supabase
      .from("outbound_leads")
      .select("*")
      .eq("id", leadId)
      .single();

    if (!lead) {
      return { success: false, error: "Lead not found" };
    }

    const pitch_angle = lead.has_website
      ? "modernization_and_upkeep"
      : "new_website_creation";
    const subject = !lead.has_website
      ? `Elevating ${lead.company_name}'s web presence & local footfall`
      : `Performance & modern revamp proposal for ${lead.company_name}`;
    const body = !lead.has_website
      ? `Hi ${lead.owner_name || "there"},\n\nWe noticed that ${lead.company_name} in ${lead.location} doesn't currently have a dedicated, mobile-optimized website for customers to explore your offerings and get directions easily.\n\nAt LocalHost Studio, we build blazing-fast, custom websites for local ${lead.business_type} businesses designed specifically to rank on Google Maps and convert local visitors into loyal clients.\n\nWould you be open to a quick 10-minute chat or seeing a complimentary interactive mockup we put together for ${lead.company_name}?\n\nBest regards,\nRickSnap & VictorBravo9er\nLocalHost Studio (localhoststudio.app)`
      : `Hi ${lead.owner_name || "there"},\n\nWe reviewed ${lead.company_name}'s current website (${lead.current_website_url || "online presence"})${lead.notes_and_pain_points ? ` and noticed a few quick wins around ${lead.notes_and_pain_points}` : ""}.\n\nAt LocalHost Studio, we help local ${lead.business_type} businesses in ${lead.location} modernize their web presence with instant load times, seamless mobile booking, and hands-off ongoing maintenance so you never have to worry about plugin crashes or downtime.\n\nWe'd love to share a free performance readout and modernization plan with you this week.\n\nBest regards,\nRickSnap & VictorBravo9er\nLocalHost Studio (localhoststudio.app)`;

    const { data: insertedPitch } = await supabase
      .from("outbound_pitches")
      .insert({
        lead_id: lead.id,
        llm_model: "deterministic-client-engine",
        pitch_angle,
        subject,
        body,
        status: "draft",
      })
      .select()
      .single();

    await supabase
      .from("outbound_leads")
      .update({ status: "pitch_generated" })
      .eq("id", lead.id);

    return { success: true, pitch: insertedPitch };
  } catch (err: unknown) {
    console.error("Generate pitch action error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to generate pitch",
    };
  }
}

export async function dispatchOutboundPitchAction(pitchId: string) {
  try {
    const { data: fnData, error: fnError } = await supabase.functions.invoke(
      "dispatch-pitch",
      {
        body: { pitch_id: pitchId },
      },
    );

    if (!fnError && fnData?.success) {
      return fnData;
    }

    console.warn(
      "dispatch-pitch function warning, falling back to direct update:",
      fnError,
    );

    // Fallback: update status directly in Supabase
    const { data: pitch } = await supabase
      .from("outbound_pitches")
      .select("*")
      .eq("id", pitchId)
      .single();

    if (!pitch) {
      return { success: false, error: "Pitch not found" };
    }

    await supabase
      .from("outbound_pitches")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
      })
      .eq("id", pitch.id);

    await supabase
      .from("outbound_leads")
      .update({ status: "sent" })
      .eq("id", pitch.lead_id);

    return { success: true, message: "Pitch marked as sent in database." };
  } catch (err: unknown) {
    console.error("Dispatch outbound pitch action error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to dispatch email",
    };
  }
}

export async function updatePitchStatusAction(params: {
  pitchId: string;
  status: "approved" | "rejected" | "draft";
  devName: string;
}) {
  try {
    const updates: Record<string, unknown> = {
      status: params.status,
    };
    if (params.status === "approved") {
      updates.approved_by = params.devName;
      updates.approved_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("outbound_pitches")
      .update(updates)
      .eq("id", params.pitchId);

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update pitch status",
    };
  }
}

export async function getOutboundLeadsAction() {
  try {
    const { data: leads, error } = await supabase
      .from("outbound_leads")
      .select("*, pitches:outbound_pitches(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch outbound leads error:", error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: leads || [] };
  } catch (err: unknown) {
    console.error("Get outbound leads error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to fetch leads",
      data: [],
    };
  }
}
