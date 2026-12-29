import {
  AlertTriangle,
  CheckCircle,
  FileUp,
  Loader2,
  Pencil,
  Search,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Upload,
} from "lucide-react";
import type React from "react";
import { useMemo, useRef, useState } from "react";
import {
  ERROR_BANNER_CLASS,
  leadStatusBadgeClass,
  pitchStatusBadgeClass,
} from "@/components/admin/adminUtils";
import {
  dispatchOutboundPitchAction,
  generatePitchForLeadAction,
  type OutboundLeadRecord,
  type OutboundLeadStatus,
  parseAndIngestCsvAction,
  updateLeadStatusAction,
  updatePitchDraftAction,
  updatePitchStatusAction,
} from "@/lib/services/outbound";

interface AdminOutboundTabProps {
  leads: OutboundLeadRecord[];
  loading: boolean;
  error: string;
  devName: string;
  onNotice: (msg: string) => void;
  onRefreshLeads: () => Promise<void>;
}

const SAMPLE_CSV_TEMPLATE = `company_name,owner_name,contact_email,contact_phone,has_website,current_website_url,business_type,location,notes_and_pain_points
`;

const LEAD_STATUS_FILTERS: Array<"all" | OutboundLeadStatus> = [
  "all",
  "imported",
  "pitch_generated",
  "sent",
  "responded",
  "bounced",
];

export default function AdminOutboundTab({
  leads,
  loading,
  error,
  devName,
  onNotice,
  onRefreshLeads,
}: AdminOutboundTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [csvText, setCsvText] = useState(SAMPLE_CSV_TEMPLATE);
  const [ingesting, setIngesting] = useState(false);
  const [csvSummary, setCsvSummary] = useState<{
    insertedCount: number;
    invalidCount: number;
  } | null>(null);

  const [statusFilter, setStatusFilter] = useState<"all" | OutboundLeadStatus>(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const [generatingLeadId, setGeneratingLeadId] = useState<string | null>(null);
  const [dispatchingPitchId, setDispatchingPitchId] = useState<string | null>(
    null,
  );
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  // Confirm dispatch state
  const [confirmDispatchPitchId, setConfirmDispatchPitchId] = useState<
    string | null
  >(null);

  // Inline pitch editor state
  const [editingPitchId, setEditingPitchId] = useState<string | null>(null);
  const [draftSubject, setDraftSubject] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        lead.company_name,
        lead.owner_name,
        lead.contact_email,
        lead.business_type,
        lead.location,
        lead.notes_and_pain_points,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [leads, statusFilter, searchQuery]);

  const handleCsvFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setCsvText(content);
      setCsvSummary(null);
      onNotice(`Loaded "${file.name}". Review and click Parse & Import Leads.`);
    } catch {
      onNotice(`Failed to read file "${file.name}".`);
    } finally {
      e.target.value = "";
    }
  };

  const handleCsvIngest = async () => {
    setIngesting(true);
    setCsvSummary(null);
    const res = await parseAndIngestCsvAction(csvText);
    setIngesting(false);

    if (res.success) {
      const inserted = res.insertedCount ?? 0;
      const invalid = res.invalidCount ?? 0;
      setCsvSummary({ insertedCount: inserted, invalidCount: invalid });
      onNotice(
        invalid > 0
          ? `Imported ${inserted} lead(s); skipped ${invalid} invalid row(s).`
          : `Imported ${inserted} lead(s) cleanly.`,
      );
      await onRefreshLeads();
    } else {
      const invalid = Array.isArray(res.invalidRows)
        ? res.invalidRows.length
        : 0;
      if (invalid > 0) {
        setCsvSummary({ insertedCount: 0, invalidCount: invalid });
      }
      onNotice(`Error ingesting CSV: ${res.error}`);
    }
  };

  const handleGeneratePitch = async (lead: OutboundLeadRecord) => {
    setGeneratingLeadId(lead.id);
    const res = await generatePitchForLeadAction(lead.id);
    setGeneratingLeadId(null);

    if (res.success && res.pitch) {
      onNotice(`Generated personalized pitch for ${lead.company_name}.`);
      await onRefreshLeads();
    } else {
      onNotice(`Error: ${res.error}`);
    }
  };

  const handlePitchApproval = async (
    pitchId: string,
    status: "approved" | "rejected",
  ) => {
    const res = await updatePitchStatusAction({
      pitchId,
      status,
      devName,
    });
    if (res.success) {
      onNotice(`Pitch marked ${status} by ${devName}.`);
      await onRefreshLeads();
    } else {
      onNotice(`Error: ${res.error}`);
    }
  };

  const handleStartEditPitch = (
    pitchId: string,
    subject: string,
    body: string,
  ) => {
    setEditingPitchId(pitchId);
    setDraftSubject(subject);
    setDraftBody(body);
  };

  const handleSaveDraft = async (pitchId: string) => {
    setSavingDraft(true);
    const res = await updatePitchDraftAction({
      pitchId,
      subject: draftSubject,
      body: draftBody,
    });
    setSavingDraft(false);

    if (res.success) {
      setEditingPitchId(null);
      onNotice("Pitch draft updated.");
      await onRefreshLeads();
    } else {
      onNotice(`Error saving draft: ${res.error}`);
    }
  };

  const handleDispatchPitch = async (pitchId: string, leadEmail: string) => {
    setDispatchingPitchId(pitchId);
    setConfirmDispatchPitchId(null);
    const res = await dispatchOutboundPitchAction(pitchId);
    setDispatchingPitchId(null);

    if (res.success) {
      onNotice(`Dispatched pitch email to ${leadEmail} by ${devName}.`);
      await onRefreshLeads();
    } else {
      onNotice(`Dispatch failed: ${res.error}`);
      await onRefreshLeads();
    }
  };

  const handleLeadOutcome = async (
    lead: OutboundLeadRecord,
    status: "responded" | "bounced",
  ) => {
    setUpdatingLeadId(lead.id);
    const res = await updateLeadStatusAction({ leadId: lead.id, status });
    setUpdatingLeadId(null);
    if (res.success) {
      onNotice(`Lead "${lead.company_name}" marked ${status}.`);
      await onRefreshLeads();
    } else {
      onNotice(`Error updating lead status: ${res.error}`);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      {error && (
        <div role="alert" className={ERROR_BANNER_CLASS}>
          Failed to load outbound leads: {error}
        </div>
      )}

      {/* CSV Ingestion Card */}
      <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-center">
          <div>
            <h3 className="font-serif text-lg font-bold text-(--text-primary)">
              Ingest Local Business Leads via CSV
            </h3>
            <p className="text-xs text-(--text-secondary)">
              Upload a <code>.csv</code> file or paste structured rows to
              validate with Zod and insert into Supabase.
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-surface) px-3.5 py-2 text-xs font-semibold text-(--text-primary) hover:opacity-90"
            >
              <FileUp className="size-3.5" /> Upload .csv File
            </button>
          </div>
        </div>

        <textarea
          rows={4}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) p-3 text-xs text-(--text-primary)"
          placeholder="Paste CSV rows here..."
        />

        {csvSummary && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md border border-(--border-line) bg-(--bg-surface) px-3.5 py-2 text-xs">
            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
              Inserted: {csvSummary.insertedCount}
            </span>
            <span
              className={`font-semibold ${
                csvSummary.invalidCount > 0
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-(--text-secondary)"
              }`}
            >
              Invalid / Skipped: {csvSummary.invalidCount}
            </span>
          </div>
        )}

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled={ingesting}
            onClick={handleCsvIngest}
            className="inline-flex items-center gap-2 rounded-md bg-(--text-primary) px-5 py-2.5 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {ingesting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            {ingesting ? "Ingesting..." : "Parse & Import Leads"}
          </button>
        </div>
      </div>

      {/* Leads Queue */}
      <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <h3 className="font-serif text-lg font-bold text-(--text-primary)">
            Outbound Leads Queue ({filteredLeads.length}
            {filteredLeads.length !== leads.length ? ` of ${leads.length}` : ""}
            )
          </h3>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-(--text-secondary)" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business, owner, location..."
              aria-label="Search outbound leads"
              className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) py-2 pr-3 pl-8 text-xs text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mb-5 flex flex-wrap gap-2">
          {LEAD_STATUS_FILTERS.map((status) => {
            const count =
              status === "all"
                ? leads.length
                : leads.filter((l) => l.status === status).length;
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
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-(--text-secondary)">
            <Loader2 className="size-4 animate-spin" /> Loading outbound
            leads...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="rounded-lg border border-dashed border-(--border-line) py-12 text-center text-xs text-(--text-secondary)">
            {leads.length === 0
              ? "No outbound leads imported yet."
              : "No leads match the active filter."}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredLeads.map((lead) => {
              const latestPitch =
                lead.pitches && lead.pitches.length > 0
                  ? lead.pitches[0]
                  : null;
              const contactEmail = lead.contact_email?.trim() || "";
              const hasEmail = Boolean(contactEmail);
              const isEditingThisPitch =
                latestPitch && editingPitchId === latestPitch.id;
              const isConfirmingDispatch =
                latestPitch && confirmDispatchPitchId === latestPitch.id;
              const canEditPitch =
                latestPitch &&
                (latestPitch.status === "draft" ||
                  latestPitch.status === "approved");

              return (
                <div
                  key={lead.id}
                  className="space-y-4 rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-5"
                >
                  <div className="flex flex-col justify-between gap-2 border-b border-(--border-subtle) pb-3 md:flex-row md:items-center">
                    <div>
                      <span className="font-serif text-base font-bold text-(--text-primary)">
                        {lead.company_name}
                      </span>
                      <span className="ml-3 text-xs text-(--text-secondary)">
                        {lead.owner_name ? `${lead.owner_name} • ` : ""}
                        {lead.location} &bull; {lead.business_type}
                      </span>
                      <div className="mt-0.5 text-[11px] text-(--text-secondary)">
                        {hasEmail ? (
                          <span>Email: {contactEmail}</span>
                        ) : (
                          <span className="font-semibold text-amber-700 dark:text-amber-300">
                            Missing contact email (dispatch disabled)
                          </span>
                        )}
                        {lead.contact_phone
                          ? ` • Phone: ${lead.contact_phone}`
                          : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2.5 py-0.5 text-[11px] font-bold ${
                          lead.has_website
                            ? "border border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200"
                            : "border border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200"
                        }`}
                      >
                        {lead.has_website ? "HAS WEBSITE" : "NO WEBSITE"}
                      </span>
                      <span
                        className={`rounded px-2.5 py-0.5 text-[11px] font-bold ${leadStatusBadgeClass(lead.status)}`}
                      >
                        {lead.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="text-xs text-(--text-secondary)">
                      <strong className="text-(--text-primary)">
                        Observed Pain Points:
                      </strong>{" "}
                      {lead.notes_and_pain_points || "None"}
                    </div>

                    {/* Lead outcome controls */}
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {lead.status !== "responded" && (
                        <button
                          type="button"
                          disabled={updatingLeadId === lead.id}
                          onClick={() => handleLeadOutcome(lead, "responded")}
                          className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:opacity-90 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                        >
                          Mark Responded
                        </button>
                      )}
                      {lead.status !== "bounced" && (
                        <button
                          type="button"
                          disabled={updatingLeadId === lead.id}
                          onClick={() => handleLeadOutcome(lead, "bounced")}
                          className="rounded border border-red-300 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-800 hover:opacity-90 disabled:opacity-50 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
                        >
                          Mark Bounced
                        </button>
                      )}
                    </div>
                  </div>

                  {latestPitch ? (
                    <div className="space-y-3 rounded-md border border-(--border-line) bg-(--bg-card) p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-(--bg-surface) px-2 py-0.5 text-[10px] font-bold tracking-wider text-(--text-primary) uppercase">
                            {latestPitch.pitch_angle} &bull;{" "}
                            {latestPitch.llm_model}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${pitchStatusBadgeClass(latestPitch.status)}`}
                          >
                            {latestPitch.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-(--text-secondary)">
                          {latestPitch.approved_by && (
                            <span>Approved by: {latestPitch.approved_by}</span>
                          )}
                          {latestPitch.dispatched_by && (
                            <span>
                              Dispatched by: {latestPitch.dispatched_by}
                            </span>
                          )}
                          {latestPitch.status === "sent" && (
                            <span className="flex items-center gap-1 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              <CheckCircle className="size-3.5" /> Dispatched
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Error message on failed dispatch */}
                      {latestPitch.error_message && (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50/80 p-3 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
                        >
                          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                          <div>
                            <strong className="block">
                              Last dispatch error:
                            </strong>
                            <span>{latestPitch.error_message}</span>
                          </div>
                        </div>
                      )}

                      {isEditingThisPitch ? (
                        <div className="space-y-3">
                          <div>
                            <label
                              htmlFor={`pitch-subject-${latestPitch.id}`}
                              className="mb-1 block text-[11px] font-semibold uppercase"
                            >
                              Subject
                            </label>
                            <input
                              id={`pitch-subject-${latestPitch.id}`}
                              type="text"
                              value={draftSubject}
                              onChange={(e) => setDraftSubject(e.target.value)}
                              className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-xs text-(--text-primary)"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`pitch-body-${latestPitch.id}`}
                              className="mb-1 block text-[11px] font-semibold uppercase"
                            >
                              Body
                            </label>
                            <textarea
                              id={`pitch-body-${latestPitch.id}`}
                              rows={6}
                              value={draftBody}
                              onChange={(e) => setDraftBody(e.target.value)}
                              className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-xs text-(--text-primary)"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingPitchId(null)}
                              className="rounded border border-(--border-line) px-3 py-1.5 text-xs text-(--text-secondary)"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={savingDraft}
                              onClick={() => handleSaveDraft(latestPitch.id)}
                              className="inline-flex items-center gap-1 rounded bg-(--text-primary) px-3 py-1.5 text-xs font-semibold text-(--bg-canvas) disabled:opacity-50"
                            >
                              {savingDraft && (
                                <Loader2 className="size-3 animate-spin" />
                              )}
                              Save Draft
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="text-xs font-bold text-(--text-primary)">
                            Subject: {latestPitch.subject}
                          </div>
                          <div className="rounded border border-(--border-subtle) bg-(--bg-canvas) p-3 text-xs whitespace-pre-line text-(--text-secondary)">
                            {latestPitch.body}
                          </div>
                        </>
                      )}

                      {/* Confirm Dispatch Box */}
                      {isConfirmingDispatch && (
                        <div className="flex flex-col justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 sm:flex-row sm:items-center dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                          <span>
                            Send{" "}
                            <strong>&ldquo;{latestPitch.subject}&rdquo;</strong>{" "}
                            to <strong>{contactEmail}</strong> via Resend? This
                            cannot be undone.
                          </span>
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDispatchPitchId(null)}
                              className="rounded border border-amber-400 px-3 py-1.5 text-xs font-semibold dark:border-amber-700"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={dispatchingPitchId === latestPitch.id}
                              onClick={() =>
                                handleDispatchPitch(
                                  latestPitch.id,
                                  contactEmail,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded bg-(--text-primary) px-3 py-1.5 text-xs font-semibold text-(--bg-canvas) disabled:opacity-50"
                            >
                              {dispatchingPitchId === latestPitch.id && (
                                <Loader2 className="size-3 animate-spin" />
                              )}
                              Confirm Send
                            </button>
                          </div>
                        </div>
                      )}

                      {latestPitch.status !== "sent" && !isEditingThisPitch && (
                        <div className="flex flex-wrap justify-end gap-2 pt-2">
                          {canEditPitch && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStartEditPitch(
                                  latestPitch.id,
                                  latestPitch.subject,
                                  latestPitch.body,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-(--border-line) bg-(--bg-surface) px-3 py-2 text-xs font-semibold text-(--text-primary) hover:opacity-90"
                            >
                              <Pencil className="size-3.5" /> Edit Draft
                            </button>
                          )}

                          {latestPitch.status === "draft" && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handlePitchApproval(
                                    latestPitch.id,
                                    "approved",
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:opacity-90 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                              >
                                <ThumbsUp className="size-3.5" /> Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handlePitchApproval(
                                    latestPitch.id,
                                    "rejected",
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 hover:opacity-90 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
                              >
                                <ThumbsDown className="size-3.5" /> Reject
                              </button>
                            </>
                          )}

                          {latestPitch.status === "rejected" && (
                            <button
                              type="button"
                              disabled={generatingLeadId === lead.id}
                              onClick={() => handleGeneratePitch(lead)}
                              className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-4 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                              <Sparkles className="size-3.5" />
                              {generatingLeadId === lead.id
                                ? "Regenerating..."
                                : "Regenerate Pitch"}
                            </button>
                          )}

                          <button
                            type="button"
                            title={
                              !hasEmail
                                ? "Add a contact_email to this lead before dispatching."
                                : latestPitch.status === "rejected"
                                  ? "Rejected pitches cannot be dispatched."
                                  : `Send pitch to ${contactEmail}`
                            }
                            disabled={
                              !hasEmail ||
                              dispatchingPitchId === latestPitch.id ||
                              latestPitch.status === "rejected"
                            }
                            onClick={() =>
                              setConfirmDispatchPitchId(latestPitch.id)
                            }
                            className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-4 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Send className="size-3.5" />
                            {dispatchingPitchId === latestPitch.id
                              ? "Sending..."
                              : !hasEmail
                                ? "Missing Email"
                                : "Dispatch via Resend"}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        disabled={generatingLeadId === lead.id}
                        onClick={() => handleGeneratePitch(lead)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-4 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        <Sparkles className="size-3.5" />
                        {generatingLeadId === lead.id
                          ? "Generating Agentic Pitch..."
                          : "Generate Custom Pitch with AI"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
