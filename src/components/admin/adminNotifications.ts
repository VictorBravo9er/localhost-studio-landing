export type AdminNotificationSeverity =
  "info" | "success" | "warning" | "error";

export interface AdminNotification {
  id: string;
  message: string;
  severity: AdminNotificationSeverity;
  source: string;
  createdAt: string;
  read: boolean;
}

export const ADMIN_NOTIFICATIONS_STORAGE_KEY =
  "localhost_studio_admin_notifications_v1";
export const MAX_ADMIN_NOTIFICATIONS = 50;

export function createNotificationEntry(params: {
  message: string;
  severity?: AdminNotificationSeverity;
  source?: string;
  id?: string;
  createdAt?: string;
}): AdminNotification {
  return {
    id:
      params.id ??
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    message: params.message,
    severity: params.severity ?? "info",
    source: params.source ?? "Admin",
    createdAt: params.createdAt ?? new Date().toISOString(),
    read: false,
  };
}

export function prependNotification(
  existing: AdminNotification[],
  entry: AdminNotification,
  maxItems = MAX_ADMIN_NOTIFICATIONS,
): AdminNotification[] {
  return [entry, ...existing].slice(0, Math.max(1, maxItems));
}

export function markNotificationRead(
  existing: AdminNotification[],
  id: string,
): AdminNotification[] {
  return existing.map((item) =>
    item.id === id ? { ...item, read: true } : item,
  );
}

export function markAllNotificationsRead(
  existing: AdminNotification[],
): AdminNotification[] {
  return existing.map((item) => (item.read ? item : { ...item, read: true }));
}

export function loadStoredNotifications(): AdminNotification[] {
  try {
    const raw = window.localStorage.getItem(ADMIN_NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is AdminNotification =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as AdminNotification).id === "string" &&
          typeof (item as AdminNotification).message === "string" &&
          typeof (item as AdminNotification).severity === "string" &&
          typeof (item as AdminNotification).createdAt === "string" &&
          typeof (item as AdminNotification).read === "boolean",
      )
      .slice(0, MAX_ADMIN_NOTIFICATIONS);
  } catch {
    return [];
  }
}

export function saveStoredNotifications(items: AdminNotification[]): void {
  try {
    window.localStorage.setItem(
      ADMIN_NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_ADMIN_NOTIFICATIONS)),
    );
  } catch {
    // Ignore storage quota or blocked-storage errors; in-memory state still works.
  }
}

export function inferNotificationSeverity(
  message: string,
): AdminNotificationSeverity {
  const lower = message.toLowerCase();
  if (
    lower.startsWith("error") ||
    lower.includes("failed") ||
    lower.includes("dispatch failed")
  ) {
    return "error";
  }
  if (lower.includes("skipped") || lower.includes("warning")) {
    return "warning";
  }
  if (
    lower.includes("saved") ||
    lower.includes("updated") ||
    lower.includes("created") ||
    lower.includes("dispatched") ||
    lower.includes("imported") ||
    lower.includes("generated") ||
    lower.includes("promoted") ||
    lower.includes("marked ") ||
    lower.includes("published") ||
    lower.includes("archived")
  ) {
    return "success";
  }
  return "info";
}

export function toastContainerClass(
  severity: AdminNotificationSeverity,
): string {
  switch (severity) {
    case "success":
      return "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/95 dark:text-emerald-100";
    case "warning":
      return "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/95 dark:text-amber-100";
    case "error":
      return "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/95 dark:text-red-100";
    default:
      return "border-(--border-line) bg-(--bg-card) text-(--text-primary)";
  }
}

export function severityDotClass(severity: AdminNotificationSeverity): string {
  switch (severity) {
    case "success":
      return "bg-emerald-500";
    case "warning":
      return "bg-amber-500";
    case "error":
      return "bg-red-500";
    default:
      return "bg-sky-500";
  }
}
