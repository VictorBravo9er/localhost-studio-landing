import { supabase } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import {
  type DevReplyInput,
  DevReplySchema,
  type InboundIntakeInput,
  InboundIntakeSchema,
} from "@/lib/validations/schemas";

export type InquiryLifecycleStatus =
  Database["public"]["Enums"]["inquiry_status"];
export type ProjectType = Database["public"]["Enums"]["project_type"];
export type ClientRecord = Database["public"]["Tables"]["clients"]["Row"];
export type InquiryRow =
  Database["public"]["Tables"]["inbound_inquiries"]["Row"];
export type InquiryRecord = InquiryRow & {
  client: ClientRecord | null;
};

export async function submitInboundIntakeAction(formData: InboundIntakeInput) {
  try {
    const validated = InboundIntakeSchema.parse(formData);

    const { data: fnData, error: fnError } = await supabase.functions.invoke(
      "inbound-intake",
      {
        body: validated,
      },
    );

    if (fnError) {
      return {
        success: false,
        error: fnError.message || "Failed to reach intake service",
      };
    }

    if (!fnData?.success) {
      return {
        success: false,
        error: fnData?.error || "Failed to process inquiry",
      };
    }

    return fnData;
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

    const { data: fnData, error: fnError } = await supabase.functions.invoke(
      "send-dev-reply",
      {
        body: validated,
      },
    );

    if (fnError) {
      return {
        success: false,
        error: fnError.message || "Failed to invoke reply service",
      };
    }

    if (!fnData?.success) {
      return {
        success: false,
        error: fnData?.error || "Failed to dispatch reply",
      };
    }

    return fnData;
  } catch (err: unknown) {
    console.error("sendDevReplyAction error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to dispatch reply",
    };
  }
}

export async function updateInquiryStatusAction(params: {
  inquiryId: string;
  status: InquiryLifecycleStatus;
  devName: string;
  devNotes?: string;
}) {
  try {
    const updates: Database["public"]["Tables"]["inbound_inquiries"]["Update"] =
      {
        status: params.status,
        reviewed_by: params.devName,
      };

    if (params.devNotes !== undefined) {
      updates.dev_notes = params.devNotes;
    }

    if (params.status === "in_progress" || params.status === "completed") {
      updates.approved_by = params.devName;
      updates.approved_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("inbound_inquiries")
      .update(updates)
      .eq("id", params.inquiryId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Failed to update inquiry status",
    };
  }
}

export async function getInboundInquiriesAction(): Promise<{
  success: boolean;
  data: InquiryRecord[];
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from("inbound_inquiries")
      .select("*, client:clients(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch inbound inquiries error:", error);
      return { success: false, error: error.message, data: [] };
    }

    return { success: true, data: (data ?? []) as InquiryRecord[] };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to fetch inquiries",
      data: [],
    };
  }
}
