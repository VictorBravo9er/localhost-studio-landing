import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useEffect } from "react";
import {
  type AdminNotification,
  type AdminNotificationSeverity,
  toastContainerClass,
} from "@/components/admin/adminNotifications";

interface AdminToastStackProps {
  toasts: AdminNotification[];
  onDismiss: (id: string) => void;
}

const AUTO_DISMISS_MS: Record<AdminNotificationSeverity, number> = {
  info: 4500,
  success: 4500,
  warning: 6500,
  error: 8000,
};

function ToastIcon({ severity }: { severity: AdminNotificationSeverity }) {
  switch (severity) {
    case "success":
      return <CheckCircle2 className="mt-0.5 size-4 shrink-0" />;
    case "warning":
      return <AlertTriangle className="mt-0.5 size-4 shrink-0" />;
    case "error":
      return <XCircle className="mt-0.5 size-4 shrink-0" />;
    default:
      return <Info className="mt-0.5 size-4 shrink-0" />;
  }
}

function AdminToastItem({
  toast,
  onDismiss,
}: {
  toast: AdminNotification;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(
      () => onDismiss(toast.id),
      AUTO_DISMISS_MS[toast.severity],
    );
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.severity, onDismiss]);

  return (
    <div
      role={toast.severity === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-lg border p-3.5 text-xs shadow-lg backdrop-blur-sm ${toastContainerClass(toast.severity)}`}
    >
      <ToastIcon severity={toast.severity} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="text-[10px] font-semibold tracking-wider uppercase opacity-75">
          {toast.source}
        </div>
        <div className="leading-snug font-medium wrap-break-word">
          {toast.message}
        </div>
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

export default function AdminToastStack({
  toasts,
  onDismiss,
}: AdminToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <AdminToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
