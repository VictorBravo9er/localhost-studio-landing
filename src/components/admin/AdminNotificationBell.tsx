import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  type AdminNotification,
  severityDotClass,
} from "@/components/admin/adminNotifications";
import { formatDateTime } from "@/components/admin/adminUtils";

interface AdminNotificationBellProps {
  notifications: AdminNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export default function AdminNotificationBell({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
}: AdminNotificationBellProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex size-9 items-center justify-center rounded-md border border-(--border-line) bg-(--bg-card) text-(--text-primary) transition-colors hover:bg-(--bg-surface)"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex min-w-4.5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-4 font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-(--border-line) bg-(--bg-card) shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-(--border-subtle) px-4 py-3">
            <div className="text-xs font-semibold text-(--text-primary)">
              Notifications ({notifications.length})
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-(--text-secondary) hover:bg-(--bg-surface) hover:text-(--text-primary)"
                >
                  <CheckCheck className="size-3.5" /> Read all
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-(--text-secondary) hover:bg-(--bg-surface) hover:text-red-700 dark:hover:text-red-300"
                >
                  <Trash2 className="size-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-(--text-secondary)">
                No notifications yet. Actions you take in the Control Room will
                appear here.
              </div>
            ) : (
              <ul className="divide-y divide-(--border-subtle)">
                {notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!item.read) onMarkRead(item.id);
                      }}
                      className={`flex w-full items-start gap-2.5 px-4 py-3 text-left text-xs transition-colors hover:bg-(--bg-surface)/60 ${
                        item.read ? "opacity-75" : "bg-(--bg-surface)/30"
                      }`}
                    >
                      <span
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${severityDotClass(item.severity)}`}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[10px] text-(--text-secondary)">
                          <span className="font-semibold tracking-wider uppercase">
                            {item.source}
                          </span>
                          <span className="whitespace-nowrap">
                            {formatDateTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="leading-snug text-(--text-primary)">
                          {item.message}
                        </p>
                      </div>
                      {!item.read && (
                        <>
                          <span className="sr-only">Unread</span>
                          <span
                            aria-hidden="true"
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-red-500"
                          />
                        </>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
