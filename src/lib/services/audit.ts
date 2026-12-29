import { supabase } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

export type AuditReferenceTable =
  Database["public"]["Enums"]["audit_reference_table"];
export type AuditStatus = Database["public"]["Enums"]["audit_status"];
export type AuditLogRecord =
  Database["public"]["Tables"]["automation_audit_logs"]["Row"];

export interface AuditLogQueryOptions {
  referenceTable?: AuditReferenceTable;
  status?: AuditStatus;
  page?: number;
  pageSize?: number;
}

export interface AuditLogQueryResult {
  success: boolean;
  data: AuditLogRecord[];
  count: number;
  page: number;
  pageSize: number;
  error?: string;
}

export function buildAuditLogRange(
  rawPage = 1,
  rawPageSize = 25,
): { from: number; to: number; page: number; pageSize: number } {
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const pageSize =
    Number.isFinite(rawPageSize) && rawPageSize >= 1
      ? Math.min(Math.floor(rawPageSize), 100)
      : 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { from, to, page, pageSize };
}

export async function getAuditLogsAction(
  options: AuditLogQueryOptions = {},
): Promise<AuditLogQueryResult> {
  const { from, to, page, pageSize } = buildAuditLogRange(
    options.page,
    options.pageSize,
  );

  try {
    let query = supabase
      .from("automation_audit_logs")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (options.referenceTable) {
      query = query.eq("reference_table", options.referenceTable);
    }

    if (options.status) {
      query = query.eq("status", options.status);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error("Fetch audit logs error:", error);
      return {
        success: false,
        data: [],
        count: 0,
        page,
        pageSize,
        error: error.message,
      };
    }

    return {
      success: true,
      data: (data ?? []) as AuditLogRecord[],
      count: count ?? 0,
      page,
      pageSize,
    };
  } catch (err: unknown) {
    return {
      success: false,
      data: [],
      count: 0,
      page,
      pageSize,
      error: err instanceof Error ? err.message : "Failed to fetch audit logs",
    };
  }
}
