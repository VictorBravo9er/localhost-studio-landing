interface AdminStatsBarProps {
  openInquiries: number;
  awaitingReply: number;
  pendingPitchDrafts: number;
  failedAuditEvents: number | null;
  publishedPortfolio: number;
}

export default function AdminStatsBar({
  openInquiries,
  awaitingReply,
  pendingPitchDrafts,
  failedAuditEvents,
  publishedPortfolio,
}: AdminStatsBarProps) {
  const stats = [
    { label: "Open Inquiries", value: openInquiries, highlight: false },
    {
      label: "Awaiting Reply",
      value: awaitingReply,
      highlight: awaitingReply > 0,
    },
    {
      label: "Pending Pitch Drafts",
      value: pendingPitchDrafts,
      highlight: pendingPitchDrafts > 0,
    },
    {
      label: "Failed Audit Events",
      value: failedAuditEvents === null ? "—" : failedAuditEvents,
      danger: (failedAuditEvents ?? 0) > 0,
    },
    {
      label: "Published Portfolio",
      value: publishedPortfolio,
      highlight: false,
    },
  ];

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`rounded-lg border p-4 ${
            stat.danger
              ? "border-red-300 bg-red-50/70 dark:border-red-800 dark:bg-red-950/30"
              : "border-(--border-line) bg-(--bg-card)"
          }`}
        >
          <div className="text-[11px] font-semibold tracking-wider text-(--text-secondary) uppercase">
            {stat.label}
          </div>
          <div
            className={`mt-1 font-serif text-2xl font-bold ${
              stat.danger
                ? "text-red-700 dark:text-red-300"
                : stat.highlight
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-(--text-primary)"
            }`}
          >
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
}
