import { LogOut, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "@/components/ThemeToggle";

interface AdminHeaderProps {
  devName: string;
  notificationBell?: ReactNode;
  onRefresh: () => void;
  onSignOut: () => void;
}

export default function AdminHeader({
  devName,
  notificationBell,
  onRefresh,
  onSignOut,
}: AdminHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 border-b border-(--border-subtle) pb-8 md:flex-row md:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-serif text-2xl font-bold text-(--text-primary)">
            LocalHost Studio
          </span>
          <span className="rounded-full border border-(--border-line) bg-(--bg-surface) px-3 py-0.5 text-xs font-medium text-(--text-secondary)">
            Admin Control Room
          </span>
          <span className="rounded-full border border-(--border-line) bg-(--bg-card) px-3 py-0.5 text-xs font-semibold text-(--text-primary)">
            Signed in: {devName}
          </span>
        </div>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Inbound Review &bull; Outbound Pitch Approvals &bull; Portfolio
          Lifecycle &bull; Audit Logs
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {notificationBell}
        <ThemeToggle />
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-medium text-(--text-primary) transition-colors hover:bg-(--bg-surface)"
        >
          <RefreshCw className="size-3.5" /> Refresh
        </button>
        <Link
          to="/"
          className="rounded-md border border-(--border-line) bg-(--bg-card) px-4 py-2 text-xs font-semibold tracking-wider text-(--text-primary) uppercase transition-colors hover:bg-(--bg-surface)"
        >
          &larr; Portfolio
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-medium text-(--text-secondary) transition-colors hover:text-red-700 dark:hover:text-red-300"
        >
          <LogOut className="size-3.5" /> Sign Out
        </button>
      </div>
    </header>
  );
}
