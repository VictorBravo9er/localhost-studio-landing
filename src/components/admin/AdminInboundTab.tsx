import {
  AlertTriangle,
  Award,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Inbox,
  Loader2,
  NotebookPen,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import {
  ERROR_BANNER_CLASS,
  formatDateTime,
  inquiryStatusBadgeClass,
  isValidHttpUrl,
  slugify,
} from "@/components/admin/adminUtils";
import {
  type InquiryLifecycleStatus,
  type InquiryRecord,
  sendDevReplyAction,
  updateInquiryStatusAction,
} from "@/lib/services/inbound";
import { createPortfolioItemAction } from "@/lib/services/portfolio";

interface AdminInboundTabProps {
  inquiries: InquiryRecord[];
  loading: boolean;
  error: string;
  devName: string;
  devEmail: string;
  portfolioCount: number;
  onNotice: (msg: string) => void;
  onRefreshInquiries: () => Promise<void>;
  onRefreshPortfolio: () => Promise<void>;
}

const STATUS_FILTERS: Array<"all" | InquiryLifecycleStatus> = [
  "all",
  "request",
  "replied",
  "in_progress",
  "completed",
  "closed",
];

export default function AdminInboundTab({
  inquiries,
  loading,
  error,
  devName,
  devEmail,
  portfolioCount,
  onNotice,
  onRefreshInquiries,
  onRefreshPortfolio,
}: AdminInboundTabProps) {
  const [statusFilter, setStatusFilter] = useState<
    "all" | InquiryLifecycleStatus
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Dev notes editor
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // Expanded sent proposal viewer
  const [expandedProposalId, setExpandedProposalId] = useState<string | null>(
    null,
  );

  // Reply composer modal
  const [replyInquiryId, setReplyInquiryId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);
  const [updatingInquiryId, setUpdatingInquiryId] = useState<string | null>(
    null,
  );

  // Promote to Portfolio modal
  const [promoteInquiry, setPromoteInquiry] = useState<InquiryRecord | null>(
    null,
  );
  const [promoteTitle, setPromoteTitle] = useState("");
  const [promoteSlug, setPromoteSlug] = useState("");
  const [promoteCategory, setPromoteCategory] = useState("");
  const [promoteLocation, setPromoteLocation] = useState("Upper Assam");
  const [promoteSummary, setPromoteSummary] = useState("");
  const [promoteTags, setPromoteTags] = useState("Custom Build, Mobile-First");
  const [promoteUrl, setPromoteUrl] = useState("");
  const [promoteError, setPromoteError] = useState("");
  const [promoting, setPromoting] = useState(false);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        inq.client?.company_name,
        inq.client?.name,
        inq.client?.email,
        inq.business_type,
        inq.project_type,
        inq.scope_details,
        inq.dev_notes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [inquiries, statusFilter, searchQuery]);

  const handleOpenReplyModal = (inq: InquiryRecord) => {
    const clientName = inq.client?.name || "Client";
    const company = inq.client?.company_name || "your business";
    setReplyInquiryId(inq.id);
    setReplySubject(
      `LocalHost Studio Technical Proposal: ${company} Web Project`,
    );
    setReplyBody(
      `Hi ${clientName},\n\nThank you for reaching out to LocalHost Studio. Rupam Krishna Bharali and Vikramjit Borah have reviewed your requirements for ${company}.\n\nBased on your project scope, we recommend a fast, mobile-first Vite & React architecture with clean WhatsApp/UPI workflows and streamlined client capture.\n\nWe would be glad to share a proposal roadmap with you. Are you available for a brief 15-minute call this week?\n\nBest regards,\n${devName} (LocalHost Studio)\n${devEmail || "hello@localhoststudio.app"}\nhttps://localhoststudio.app`,
    );
  };

  const handleSendDevReply = async (inq: InquiryRecord) => {
    if (!inq.client?.email) {
      onNotice("Error: Client email is missing.");
      return;
    }
    setReplying(true);
    const res = await sendDevReplyAction({
      inquiry_id: inq.id,
      client_email: inq.client.email,
      subject: replySubject,
      body: replyBody,
    });
    setReplying(false);
    if (res.success) {
      setReplyInquiryId(null);
      onNotice(`Proposal dispatched to ${inq.client.email} by ${devName}.`);
      await onRefreshInquiries();
    } else {
      onNotice(`Error: ${res.error}`);
    }
  };

  const handleTransitionInquiry = async (
    inq: InquiryRecord,
    nextStatus: InquiryLifecycleStatus,
  ) => {
    setUpdatingInquiryId(inq.id);
    const res = await updateInquiryStatusAction({
      inquiryId: inq.id,
      status: nextStatus,
      devName,
    });
    setUpdatingInquiryId(null);
    if (res.success) {
      onNotice(
        `Inquiry for ${inq.client?.company_name || "client"} marked ${nextStatus} by ${devName}.`,
      );
      await onRefreshInquiries();
    } else {
      onNotice(`Error updating status: ${res.error}`);
    }
  };

  const openNotesEditor = (inq: InquiryRecord) => {
    if (editingNotesId === inq.id) {
      setEditingNotesId(null);
      return;
    }
    setEditingNotesId(inq.id);
    setNotesDraft(inq.dev_notes || "");
  };

  const handleSaveNotes = async (inq: InquiryRecord) => {
    setSavingNotes(true);
    const res = await updateInquiryStatusAction({
      inquiryId: inq.id,
      status: inq.status,
      devName,
      devNotes: notesDraft.trim(),
    });
    setSavingNotes(false);
    if (res.success) {
      setEditingNotesId(null);
      onNotice(
        `Saved developer notes for ${inq.client?.company_name || "inquiry"}.`,
      );
      await onRefreshInquiries();
    } else {
      onNotice(`Error saving notes: ${res.error}`);
    }
  };

  const openPromoteModal = (inq: InquiryRecord) => {
    const company = inq.client?.company_name || "Client Project";
    setPromoteInquiry(inq);
    setPromoteTitle(company);
    setPromoteSlug(slugify(company));
    setPromoteCategory(inq.business_type);
    setPromoteLocation("Upper Assam");
    setPromoteSummary(inq.scope_details);
    setPromoteTags("Custom Build, Mobile-First, Local SEO");
    setPromoteUrl(inq.client?.website || "");
    setPromoteError("");
  };

  const handlePromoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteInquiry) return;

    const trimmedUrl = promoteUrl.trim();
    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setPromoteError("Live URL must start with http:// or https://.");
      return;
    }

    setPromoteError("");
    setPromoting(true);
    const res = await createPortfolioItemAction({
      inquiry_id: promoteInquiry.id,
      title: promoteTitle.trim(),
      slug: promoteSlug.trim(),
      category: promoteCategory.trim(),
      location: promoteLocation.trim(),
      status: "live",
      summary: promoteSummary.trim(),
      tags: promoteTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      live_url: trimmedUrl || null,
      sort_order: portfolioCount + 1,
      is_published: true,
    });
    setPromoting(false);

    if (res.success) {
      setPromoteInquiry(null);
      onNotice(
        `Promoted "${promoteTitle}" to live portfolio (approved by ${devName}).`,
      );
      await onRefreshPortfolio();
    } else {
      setPromoteError(res.error || "Failed to promote inquiry to portfolio.");
    }
  };

  return (
    <div className="mt-8 space-y-6">
      {error && (
        <div role="alert" className={ERROR_BANNER_CLASS}>
          Failed to load inbound inquiries: {error}
        </div>
      )}

      <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <h3 className="font-serif text-lg font-bold text-(--text-primary)">
            Inbound Inquiries Queue ({filteredInquiries.length}
            {filteredInquiries.length !== inquiries.length
              ? ` of ${inquiries.length}`
              : ""}
            )
          </h3>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-(--text-secondary)" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, client, scope..."
              aria-label="Search inbound inquiries"
              className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) py-2 pr-3 pl-8 text-xs text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mb-5 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => {
            const count =
              status === "all"
                ? inquiries.length
                : inquiries.filter((i) => i.status === status).length;
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase transition-colors ${
                  active
                    ? "border-(--text-primary) bg-(--text-primary) text-(--bg-canvas)"
                    : "border-(--border-line) bg-(--bg-surface) text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                {status.replace("_", " ")} ({count})
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-center text-xs text-(--text-secondary)">
            <Loader2 className="size-4 animate-spin" /> Loading inquiries from
            Supabase...
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-(--border-line) py-12 text-center text-xs text-(--text-secondary)">
            <Inbox className="mx-auto mb-2 size-8 opacity-50" />
            {inquiries.length === 0
              ? "No inbound inquiries in the database yet."
              : "No inquiries match the active filter."}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInquiries.map((inq) => {
              const hasSentProposal = Boolean(
                inq.reply_email_subject || inq.reply_email_body,
              );
              const isProposalExpanded = expandedProposalId === inq.id;
              const isEditingNotes = editingNotesId === inq.id;

              return (
                <div
                  key={inq.id}
                  className="space-y-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-5"
                >
                  <div className="flex flex-col justify-between gap-2 border-b border-(--border-subtle) pb-3 md:flex-row md:items-center">
                    <div>
                      <span className="font-serif text-base font-bold text-(--text-primary)">
                        {inq.client?.company_name || "Unknown Company"}
                      </span>
                      <span className="ml-3 text-xs text-(--text-secondary)">
                        {inq.client?.name} &bull; {inq.client?.email}{" "}
                        {inq.client?.phone ? `(${inq.client.phone})` : ""}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-0.5 text-[11px] text-(--text-primary)">
                        {inq.budget_range}
                      </span>
                      <span
                        className={`rounded px-2.5 py-0.5 text-[11px] font-bold ${inquiryStatusBadgeClass(inq.status)}`}
                      >
                        {inq.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 text-xs text-(--text-secondary) sm:grid-cols-2">
                    <div>
                      <strong>Category:</strong> {inq.business_type}
                    </div>
                    <div>
                      <strong>Project Type:</strong> {inq.project_type}
                    </div>
                    {inq.target_timeline ? (
                      <div>
                        <strong>Timeline:</strong> {inq.target_timeline}
                      </div>
                    ) : null}
                    {inq.client?.website ? (
                      <div>
                        <strong>Website:</strong> {inq.client.website}
                      </div>
                    ) : null}
                  </div>

                  <p className="text-xs leading-relaxed text-(--text-secondary)">
                    <strong className="text-(--text-primary)">Scope:</strong>{" "}
                    {inq.scope_details}
                  </p>

                  {/* Attribution & Timestamps */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-(--text-secondary)">
                    <span>Created: {formatDateTime(inq.created_at)}</span>
                    {inq.reviewed_by && (
                      <span>Reviewed by: {inq.reviewed_by}</span>
                    )}
                    {inq.replied_by && (
                      <span>
                        Replied by: {inq.replied_by}
                        {inq.replied_at
                          ? ` (${formatDateTime(inq.replied_at)})`
                          : ""}
                      </span>
                    )}
                    {inq.approved_by && (
                      <span>
                        Approved by: {inq.approved_by}
                        {inq.approved_at
                          ? ` (${formatDateTime(inq.approved_at)})`
                          : ""}
                      </span>
                    )}
                  </div>

                  {/* Read-only Sent Proposal */}
                  {hasSentProposal && (
                    <div className="rounded-md border border-(--border-line) bg-(--bg-card) p-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedProposalId(
                            isProposalExpanded ? null : inq.id,
                          )
                        }
                        className="flex w-full items-center justify-between text-left text-xs font-semibold text-(--text-primary)"
                      >
                        <span>
                          Sent Proposal:{" "}
                          {inq.reply_email_subject || "(No subject)"}
                        </span>
                        {isProposalExpanded ? (
                          <ChevronUp className="size-3.5" />
                        ) : (
                          <ChevronDown className="size-3.5" />
                        )}
                      </button>
                      {isProposalExpanded && (
                        <div className="mt-2 space-y-1 border-t border-(--border-subtle) pt-2 text-xs text-(--text-secondary)">
                          {inq.replied_at && (
                            <div className="text-[11px]">
                              Sent {formatDateTime(inq.replied_at)}
                              {inq.replied_by ? ` by ${inq.replied_by}` : ""}
                            </div>
                          )}
                          <div className="rounded border border-(--border-subtle) bg-(--bg-canvas) p-3 whitespace-pre-line">
                            {inq.reply_email_body || "—"}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dev Notes */}
                  {!isEditingNotes && inq.dev_notes && (
                    <div className="rounded-md border border-(--border-subtle) bg-(--bg-canvas) px-3 py-2 text-xs text-(--text-secondary)">
                      <strong className="text-(--text-primary)">
                        Dev Notes:
                      </strong>{" "}
                      {inq.dev_notes}
                    </div>
                  )}

                  {isEditingNotes && (
                    <div className="space-y-2 rounded-md border border-(--border-line) bg-(--bg-card) p-3">
                      <label
                        htmlFor={`dev-notes-${inq.id}`}
                        className="block text-[11px] font-semibold tracking-wider text-(--text-secondary) uppercase"
                      >
                        Developer Notes
                      </label>
                      <textarea
                        id={`dev-notes-${inq.id}`}
                        rows={3}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Internal context, pricing breakdown, follow-up schedule..."
                        className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-xs text-(--text-primary)"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingNotesId(null)}
                          className="rounded border border-(--border-line) px-3 py-1.5 text-xs text-(--text-secondary)"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingNotes}
                          onClick={() => handleSaveNotes(inq)}
                          className="inline-flex items-center gap-1 rounded bg-(--text-primary) px-3 py-1.5 text-xs font-semibold text-(--bg-canvas) disabled:opacity-50"
                        >
                          {savingNotes && (
                            <Loader2 className="size-3 animate-spin" />
                          )}
                          Save Notes
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openNotesEditor(inq)}
                      className="inline-flex items-center gap-1 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface)"
                    >
                      <NotebookPen className="size-3.5" />{" "}
                      {inq.dev_notes ? "Edit Notes" : "Add Notes"}
                    </button>

                    {inq.status !== "closed" && inq.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => handleOpenReplyModal(inq)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-semibold text-(--text-primary) hover:bg-(--bg-surface)"
                      >
                        Compose Reply <Send className="size-3.5" />
                      </button>
                    )}

                    {inq.status !== "in_progress" &&
                      inq.status !== "completed" &&
                      inq.status !== "closed" && (
                        <button
                          type="button"
                          disabled={updatingInquiryId === inq.id}
                          onClick={() =>
                            handleTransitionInquiry(inq, "in_progress")
                          }
                          className="rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-semibold text-(--text-primary) hover:bg-(--bg-surface) disabled:opacity-50"
                        >
                          Approve &rarr; In Progress
                        </button>
                      )}

                    {inq.status !== "completed" && inq.status !== "closed" && (
                      <button
                        type="button"
                        disabled={updatingInquiryId === inq.id}
                        onClick={() =>
                          handleTransitionInquiry(inq, "completed")
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:opacity-90 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                      >
                        <CheckCircle className="size-3.5" /> Mark Completed
                      </button>
                    )}

                    {inq.status !== "closed" && (
                      <button
                        type="button"
                        disabled={updatingInquiryId === inq.id}
                        onClick={() => handleTransitionInquiry(inq, "closed")}
                        className="inline-flex items-center gap-1 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-semibold text-(--text-secondary) hover:text-red-700 disabled:opacity-50 dark:hover:text-red-300"
                      >
                        <XCircle className="size-3.5" /> Close
                      </button>
                    )}

                    {inq.status === "completed" && (
                      <button
                        type="button"
                        onClick={() => openPromoteModal(inq)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-3.5 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase hover:opacity-90"
                      >
                        <Award className="size-3.5" /> Promote to Portfolio
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dev Review & Reply Modal */}
      {replyInquiryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl space-y-4 rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
              <h4 className="font-serif text-lg font-bold text-(--text-primary)">
                Review &amp; Compose Tailored Proposal Email
              </h4>
              <button
                type="button"
                onClick={() => setReplyInquiryId(null)}
                className="text-xs text-(--text-secondary) hover:text-(--text-primary)"
              >
                Cancel
              </button>
            </div>

            <div>
              <label
                htmlFor="admin-reply-subject"
                className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
              >
                Subject Line
              </label>
              <input
                id="admin-reply-subject"
                type="text"
                value={replySubject}
                onChange={(e) => setReplySubject(e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2 text-sm text-(--text-primary)"
              />
            </div>

            <div>
              <label
                htmlFor="admin-reply-body"
                className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
              >
                Email Body
              </label>
              <textarea
                id="admin-reply-body"
                rows={8}
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2 text-xs text-(--text-primary)"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReplyInquiryId(null)}
                className="rounded-md border border-(--border-line) px-4 py-2 text-xs font-semibold text-(--text-secondary)"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={replying}
                onClick={() => {
                  const target = inquiries.find((i) => i.id === replyInquiryId);
                  if (target) handleSendDevReply(target);
                }}
                className="inline-flex items-center gap-2 rounded-md bg-(--text-primary) px-5 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {replying && <Loader2 className="size-3.5 animate-spin" />}
                {replying ? "Sending..." : "Dispatch Proposal via Resend"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Promote to Portfolio Modal */}
      {promoteInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handlePromoteSubmit}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
              <h4 className="font-serif text-lg font-bold text-(--text-primary)">
                Promote Inquiry to Portfolio
              </h4>
              <button
                type="button"
                onClick={() => setPromoteInquiry(null)}
                className="text-xs text-(--text-secondary)"
              >
                Cancel
              </button>
            </div>

            {promoteError && (
              <div role="alert" className={ERROR_BANNER_CLASS}>
                {promoteError}
              </div>
            )}

            {!promoteUrl.trim() && (
              <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  Publishing as <strong>live</strong> without a Live URL means
                  the portfolio card will have no outbound link. Add an{" "}
                  <code>https://</code> URL when ready.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="promote-title"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Title *
                </label>
                <input
                  id="promote-title"
                  type="text"
                  required
                  value={promoteTitle}
                  onChange={(e) => setPromoteTitle(e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
                />
              </div>
              <div>
                <label
                  htmlFor="promote-slug"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Slug *
                </label>
                <input
                  id="promote-slug"
                  type="text"
                  required
                  value={promoteSlug}
                  onChange={(e) => setPromoteSlug(e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
                />
              </div>
              <div>
                <label
                  htmlFor="promote-category"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Category *
                </label>
                <input
                  id="promote-category"
                  type="text"
                  required
                  value={promoteCategory}
                  onChange={(e) => setPromoteCategory(e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
                />
              </div>
              <div>
                <label
                  htmlFor="promote-location"
                  className="mb-1 block text-xs font-semibold uppercase"
                >
                  Location *
                </label>
                <input
                  id="promote-location"
                  type="text"
                  required
                  value={promoteLocation}
                  onChange={(e) => setPromoteLocation(e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="promote-url"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Live URL (http:// or https://)
              </label>
              <input
                id="promote-url"
                type="url"
                value={promoteUrl}
                onChange={(e) => {
                  setPromoteUrl(e.target.value);
                  if (promoteError) setPromoteError("");
                }}
                placeholder="https://client-site.com"
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
              />
            </div>

            <div>
              <label
                htmlFor="promote-tags"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Tags (comma-separated)
              </label>
              <input
                id="promote-tags"
                type="text"
                value={promoteTags}
                onChange={(e) => setPromoteTags(e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
              />
            </div>

            <div>
              <label
                htmlFor="promote-summary"
                className="mb-1 block text-xs font-semibold uppercase"
              >
                Summary *
              </label>
              <textarea
                id="promote-summary"
                required
                rows={3}
                value={promoteSummary}
                onChange={(e) => setPromoteSummary(e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm text-(--text-primary)"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPromoteInquiry(null)}
                className="rounded-md border border-(--border-line) px-4 py-2 text-xs font-semibold text-(--text-secondary)"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={promoting}
                className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-5 py-2 text-xs font-semibold text-(--bg-canvas) uppercase disabled:opacity-50"
              >
                {promoting && <Loader2 className="size-3.5 animate-spin" />}
                {promoting ? "Publishing..." : "Publish to Portfolio"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
