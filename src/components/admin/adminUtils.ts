import type { AuditStatus } from "@/lib/services/audit";
import type { InquiryLifecycleStatus } from "@/lib/services/inbound";
import type {
  OutboundLeadStatus,
  OutboundPitchStatus,
} from "@/lib/services/outbound";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function inquiryStatusBadgeClass(
  status: InquiryLifecycleStatus,
): string {
  switch (status) {
    case "completed":
    case "replied":
      return "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
    case "in_progress":
      return "border border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200";
    case "closed":
      return "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300";
    default:
      return "border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200";
  }
}

export function leadStatusBadgeClass(status: OutboundLeadStatus): string {
  switch (status) {
    case "responded":
      return "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
    case "sent":
      return "border border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200";
    case "bounced":
      return "border border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200";
    case "pitch_generated":
      return "border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200";
    default:
      return "border border-(--border-line) bg-(--bg-card) text-(--text-primary)";
  }
}

export function pitchStatusBadgeClass(status: OutboundPitchStatus): string {
  switch (status) {
    case "approved":
    case "sent":
      return "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
    case "rejected":
      return "border border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200";
    default:
      return "border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200";
  }
}

export function auditStatusBadgeClass(status: AuditStatus): string {
  return status === "success"
    ? "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
    : "border border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200";
}

export const ERROR_BANNER_CLASS =
  "rounded-md border border-red-300 bg-red-50/80 p-4 text-xs font-medium text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200";
