import Papa from "papaparse";
import { supabase } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import {
  type OutboundLeadCsvRow,
  OutboundLeadCsvSchema,
} from "@/lib/validations/schemas";

export type OutboundLeadStatus =
  Database["public"]["Enums"]["outbound_lead_status"];
export type OutboundPitchStatus =
  Database["public"]["Enums"]["outbound_pitch_status"];
export type PitchAngle = Database["public"]["Enums"]["pitch_angle"];
export type OutboundPitchRecord =
  Database["public"]["Tables"]["outbound_pitches"]["Row"];
export type OutboundLeadRow =
  Database["public"]["Tables"]["outbound_leads"]["Row"];
export type OutboundLeadRecord = OutboundLeadRow & {
  pitches: OutboundPitchRecord[];
};

export function sortPitchesByNewest(
  pitches?: OutboundPitchRecord[] | null,
): OutboundPitchRecord[] {
  if (!pitches || pitches.length === 0) return [];
  return [...pitches].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
}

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
      reference_table: "outbound_leads",
      reference_id: null,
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

    if (fnError) {
      return {
        success: false,
        error: fnError.message || "Failed to reach pitch generation service",
      };
    }

    if (!fnData?.success) {
      return {
        success: false,
        error: fnData?.error || "Failed to generate pitch",
      };
    }

    return fnData;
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

    if (fnError) {
      return {
        success: false,
        error: fnError.message || "Failed to reach pitch dispatch service",
      };
    }

    if (!fnData?.success) {
      return {
        success: false,
        error: fnData?.error || "Failed to dispatch email",
      };
    }

    return fnData;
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
    const updates: Database["public"]["Tables"]["outbound_pitches"]["Update"] =
      {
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

export async function updatePitchDraftAction(params: {
  pitchId: string;
  subject: string;
  body: string;
}): Promise<{ success: boolean; error?: string }> {
  const subject = params.subject.trim();
  const body = params.body.trim();

  if (subject.length < 3) {
    return {
      success: false,
      error: "Subject line must be at least 3 characters.",
    };
  }

  if (body.length < 10) {
    return {
      success: false,
      error: "Pitch body must be at least 10 characters.",
    };
  }

  try {
    const { data, error } = await supabase
      .from("outbound_pitches")
      .update({ subject, body })
      .eq("id", params.pitchId)
      .in("status", ["draft", "approved"])
      .select("id");

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return {
        success: false,
        error:
          "Pitch cannot be edited (only draft or approved pitches are editable).",
      };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update pitch draft",
    };
  }
}

export async function updateLeadStatusAction(params: {
  leadId: string;
  status: Extract<OutboundLeadStatus, "responded" | "bounced">;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from("outbound_leads")
      .update({ status: params.status })
      .eq("id", params.leadId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update lead status",
    };
  }
}

export async function getOutboundLeadsAction(): Promise<{
  success: boolean;
  data: OutboundLeadRecord[];
  error?: string;
}> {
  try {
    const { data: leads, error } = await supabase
      .from("outbound_leads")
      .select("*, pitches:outbound_pitches(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch outbound leads error:", error);
      return { success: false, error: error.message, data: [] };
    }

    const sortedLeads: OutboundLeadRecord[] = (leads ?? []).map((lead) => ({
      ...lead,
      pitches: sortPitchesByNewest(lead.pitches),
    }));

    return { success: true, data: sortedLeads };
  } catch (err: unknown) {
    console.error("Get outbound leads error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to fetch leads",
      data: [],
    };
  }
}
