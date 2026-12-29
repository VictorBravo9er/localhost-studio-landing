import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Loader2,
  ScrollText,
} from "lucide-react";
import { Fragment, useCallback, useEffect, useState } from "react";
import {
  auditStatusBadgeClass,
  ERROR_BANNER_CLASS,
  formatDateTime,
} from "@/components/admin/adminUtils";
import {
  type AuditLogRecord,
  type AuditReferenceTable,
  type AuditStatus,
  getAuditLogsAction,
} from "@/lib/services/audit";

const REFERENCE_TABLES: Array<"all" | AuditReferenceTable> = [
  "all",
  "clients",
  "inbound_inquiries",
  "outbound_leads",
  "outbound_pitches",
  "portfolio_items",
];

const PAGE_SIZE = 20;

interface AdminAuditTabProps {
  refreshSignal: number;
  onFailedCountChange?: (count: number) => void;
}

export default function AdminAuditTab({
  refreshSignal,
  onFailedCountChange,
}: AdminAuditTabProps) {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [tableFilter, setTableFilter] = useState<"all" | AuditReferenceTable>(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<"all" | AuditStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await getAuditLogsAction({
      referenceTable: tableFilter === "all" ? undefined : tableFilter,
      status: statusFilter === "all" ? undefined : statusFilter,
      page,
      pageSize: PAGE_SIZE,
    });
    if (res.success) {
      setLogs(res.data);
      setTotalCount(res.count);
      if (statusFilter === "failed" && tableFilter === "all") {
        onFailedCountChange?.(res.count);
      }
    } else {
      setError(res.error || "Failed to load audit logs.");
    }
    setLoading(false);
  }, [page, tableFilter, statusFilter, onFailedCountChange]);

  useEffect(() => {
    void refreshSignal;
    fetchLogs();
  }, [fetchLogs, refreshSignal]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="mt-8 space-y-6">
      {error && (
        <div role="alert" className={ERROR_BANNER_CLASS}>
          Failed to load audit logs: {error}
        </div>
      )}

      <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h3 className="font-serif text-lg font-bold text-(--text-primary)">
              Automation Audit Logs ({totalCount})
            </h3>
            <p className="text-xs text-(--text-secondary)">
              Inspect Edge Function dispatches, CSV imports, and error payloads
              from <code>automation_audit_logs</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter audit logs by table"
              value={tableFilter}
              onChange={(e) => {
                setTableFilter(e.target.value as "all" | AuditReferenceTable);
                setPage(1);
              }}
              className="rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-xs text-(--text-primary)"
            >
              {REFERENCE_TABLES.map((tbl) => (
                <option key={tbl} value={tbl}>
                  {tbl === "all" ? "All Tables" : tbl}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setStatusFilter((prev) =>
                  prev === "failed" ? "all" : "failed",
                );
                setPage(1);
              }}
              className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                statusFilter === "failed"
                  ? "border-red-400 bg-red-600 text-white dark:border-red-700"
                  : "border-(--border-line) bg-(--bg-surface) text-(--text-primary) hover:opacity-90"
              }`}
            >
              {statusFilter === "failed" ? "Showing Failures" : "Failures Only"}
            </button>

            <select
              aria-label="Filter audit logs by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | AuditStatus);
                setPage(1);
              }}
              className="rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-xs text-(--text-primary)"
            >
              <option value="all">All Statuses</option>
              <option value="success">success</option>
              <option value="failed">failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-(--text-secondary)">
            <Loader2 className="size-4 animate-spin" /> Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-(--border-line) py-12 text-center text-xs text-(--text-secondary)">
            <ScrollText className="mx-auto mb-2 size-8 opacity-50" />
            No audit log entries match the current filter.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-(--border-subtle)">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-(--border-subtle) bg-(--bg-surface) text-[11px] font-semibold tracking-wider text-(--text-secondary) uppercase">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Table</th>
                    <th className="px-4 py-3">Step</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--border-subtle)">
                  {logs.map((log) => {
                    const isExpanded = expandedId === log.id;
                    return (
                      <Fragment key={log.id}>
                        <tr className="bg-(--bg-card) hover:bg-(--bg-surface)/50">
                          <td className="px-4 py-3 whitespace-nowrap text-(--text-secondary)">
                            {formatDateTime(log.created_at)}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-(--text-primary)">
                            {log.reference_table}
                          </td>
                          <td className="px-4 py-3 font-medium text-(--text-primary)">
                            {log.step}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${auditStatusBadgeClass(log.status)}`}
                            >
                              {log.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : log.id)
                              }
                              className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-surface) px-2.5 py-1 text-[11px] font-medium text-(--text-primary) hover:opacity-90"
                            >
                              {isExpanded ? (
                                <>
                                  Hide <ChevronUp className="size-3" />
                                </>
                              ) : (
                                <>
                                  Inspect <ChevronDown className="size-3" />
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-(--bg-surface)/40">
                            <td colSpan={5} className="px-4 py-3">
                              <div className="mb-1 text-[11px] text-(--text-secondary)">
                                Reference ID:{" "}
                                <span className="font-mono text-(--text-primary)">
                                  {log.reference_id || "null"}
                                </span>
                              </div>
                              <pre className="max-h-72 overflow-auto rounded-md border border-(--border-line) bg-(--bg-canvas) p-3 font-mono text-[11px] text-(--text-primary)">
                                {JSON.stringify(
                                  log.response_payload ?? {},
                                  null,
                                  2,
                                )}
                              </pre>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-(--text-secondary)">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-card) px-3 py-1.5 font-medium text-(--text-primary) disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded border border-(--border-line) bg-(--bg-card) px-3 py-1.5 font-medium text-(--text-primary) disabled:opacity-40"
                >
                  Next <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
