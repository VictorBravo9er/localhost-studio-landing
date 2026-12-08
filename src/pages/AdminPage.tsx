import {
  CheckCircle,
  Inbox,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  Sparkles,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getInboundInquiriesAction,
  sendDevReplyAction,
} from "@/lib/services/inbound";
import {
  dispatchOutboundPitchAction,
  generatePitchForLeadAction,
  getOutboundLeadsAction,
  parseAndIngestCsvAction,
} from "@/lib/services/outbound";

interface InquiryRecord {
  id: string;
  client_id: string;
  business_type: string;
  project_type: string;
  budget_range: string;
  target_timeline?: string;
  scope_details: string;
  status: string;
  created_at: string;
  client?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    company_name: string;
    website?: string;
  };
}

interface OutboundLeadRecord {
  id: string;
  company_name: string;
  owner_name?: string;
  contact_email?: string;
  contact_phone?: string;
  has_website: boolean;
  current_website_url?: string;
  business_type: string;
  location: string;
  notes_and_pain_points?: string;
  status: string;
  created_at: string;
  pitches?: Array<{
    id: string;
    subject: string;
    body: string;
    pitch_angle: string;
    llm_model: string;
    status: string;
  }>;
}

const SAMPLE_CSV_TEMPLATE = `company_name,owner_name,contact_email,contact_phone,has_website,current_website_url,business_type,location,notes_and_pain_points
`;

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"scene1" | "scene2">("scene1");

  // Scene 1: Inbound Inquiries state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [replyInquiryId, setReplyInquiryId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);
  const [scene1Notice, setScene1Notice] = useState("");

  // Scene 2: Outbound Leads state
  const [csvText, setCsvText] = useState(SAMPLE_CSV_TEMPLATE);
  const [leads, setLeads] = useState<OutboundLeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [ingesting, setIngesting] = useState(false);
  const [generatingLeadId, setGeneratingLeadId] = useState<string | null>(null);
  const [dispatchingPitchId, setDispatchingPitchId] = useState<string | null>(
    null,
  );
  const [scene2Notice, setScene2Notice] = useState("");

  const fetchInquiries = useCallback(async () => {
    setLoadingInquiries(true);
    const res = await getInboundInquiriesAction();
    if (res.success && res.data) {
      setInquiries(res.data as InquiryRecord[]);
    }
    setLoadingInquiries(false);
  }, []);

  const fetchLeads = useCallback(async () => {
    setLoadingLeads(true);
    const res = await getOutboundLeadsAction();
    if (res.success && res.data) {
      setLeads(res.data as OutboundLeadRecord[]);
    }
    setLoadingLeads(false);
  }, []);

  useEffect(() => {
    fetchInquiries();
    fetchLeads();
  }, [fetchLeads, fetchInquiries]);

  const handleOpenReplyModal = (inq: InquiryRecord) => {
    const clientName = inq.client?.name || "Client";
    const company = inq.client?.company_name || "your business";
    setReplyInquiryId(inq.id);
    setReplySubject(
      `LocalHost Studio Technical Proposal: ${company} Web Project`,
    );
    setReplyBody(
      `Hi ${clientName},\n\nThank you for reaching out to LocalHost Studio. RickSnap and VictorBravo9er have reviewed your requirements for ${company}.\n\nBased on your project scope, we recommend an optimized Vite & React architecture with clean mobile responsiveness and streamlined client capture.\n\nWe would be glad to share an interactive architecture diagram and proposal roadmap with you. Are you available for a brief 15-minute call this week?\n\nBest regards,\nRickSnap & VictorBravo9er\nLocalHost Studio (localhoststudio.app)`,
    );
  };

  const handleSendDevReply = async (inq: InquiryRecord) => {
    if (!inq.client?.email) {
      setScene1Notice("Error: Client email is missing.");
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
      setScene1Notice(`Proposal successfully sent to ${inq.client.email}!`);
      await fetchInquiries();
    } else {
      setScene1Notice(`Error: ${res.error}`);
    }
  };

  const handleCsvIngest = async () => {
    if (!csvText.trim() || csvText.trim() === SAMPLE_CSV_TEMPLATE.trim()) {
      setScene2Notice("Please enter or paste at least one CSV record.");
      return;
    }

    setIngesting(true);
    setScene2Notice("");
    const res = await parseAndIngestCsvAction(csvText);
    setIngesting(false);

    if (res.success) {
      setScene2Notice(
        `Successfully parsed and stored ${res.insertedCount} leads into outbound_leads!`,
      );
      setCsvText(SAMPLE_CSV_TEMPLATE);
      await fetchLeads();
    } else {
      setScene2Notice(`Error ingesting CSV: ${res.error}`);
    }
  };

  const handleGeneratePitch = async (lead: OutboundLeadRecord) => {
    setGeneratingLeadId(lead.id);
    const res = await generatePitchForLeadAction(lead.id);
    setGeneratingLeadId(null);

    if (res.success && res.pitch) {
      setScene2Notice(`Generated personalized pitch for ${lead.company_name}!`);
      await fetchLeads();
    } else {
      setScene2Notice(`Error: ${res.error}`);
    }
  };

  const handleDispatchPitch = async (pitchId: string, leadEmail?: string) => {
    setDispatchingPitchId(pitchId);
    const res = await dispatchOutboundPitchAction(pitchId);
    setDispatchingPitchId(null);

    if (res.success) {
      setScene2Notice(`Dispatched cold pitch email to ${leadEmail || "lead"}!`);
      await fetchLeads();
    } else {
      setScene2Notice(`Dispatch failed: ${res.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] p-6 md:p-12">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-serif text-2xl font-bold text-[var(--text-primary)]">
                R&amp;V Studio
              </span>
              <span className="rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 py-0.5 font-mono text-xs font-medium text-[var(--text-secondary)]">
                Admin Control Room
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Scene 1 Inbound Review &bull; Scene 2 Agentic Outbound LLM Pitch
              Engine
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                fetchInquiries();
                fetchLeads();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface)]"
            >
              <RefreshCw className="size-3.5" /> Refresh Data
            </button>
            <Link
              to="/"
              className="rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase transition-colors hover:bg-[var(--bg-surface)]"
            >
              &larr; View Client Portfolio
            </Link>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="mt-8 flex gap-4 border-b border-[var(--border-subtle)] pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("scene1")}
            className={`flex items-center gap-2 pb-2 text-sm font-semibold transition-colors ${
              activeTab === "scene1"
                ? "border-b-2 border-[var(--text-primary)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Mail className="size-4" /> Scene 1: Inbound Intake &amp; Dev Review
            <span className="ml-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px]">
              {inquiries.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scene2")}
            className={`flex items-center gap-2 pb-2 text-sm font-semibold transition-colors ${
              activeTab === "scene2"
                ? "border-b-2 border-[var(--text-primary)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Sparkles className="size-4" /> Scene 2: Outbound CSV &amp; Agentic
            LLM Pitch Engine
            <span className="ml-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px]">
              {leads.length}
            </span>
          </button>
        </div>

        {/* Scene 1: Inbound Review */}
        {activeTab === "scene1" && (
          <div className="mt-8 space-y-6">
            {scene1Notice && (
              <div className="rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] p-4 text-xs font-medium text-[var(--text-primary)]">
                {scene1Notice}
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <h3 className="mb-4 font-serif text-lg font-bold text-[var(--text-primary)]">
                Inbound Inquiries Queue ({inquiries.length})
              </h3>

              {loadingInquiries ? (
                <div className="flex items-center justify-center gap-2 py-12 text-center text-xs text-[var(--text-secondary)]">
                  <Loader2 className="size-4 animate-spin" /> Loading inquiries
                  from Supabase...
                </div>
              ) : inquiries.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border-line)] py-12 text-center text-xs text-[var(--text-secondary)]">
                  <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                  No inbound inquiries in the database yet. Fill out the project
                  intake form on the portfolio page to test!
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-5"
                    >
                      <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 md:flex-row md:items-center">
                        <div>
                          <span className="font-serif text-base font-bold text-[var(--text-primary)]">
                            {inq.client?.company_name || "Unknown Company"}
                          </span>
                          <span className="ml-3 font-mono text-xs text-[var(--text-secondary)]">
                            {inq.client?.name} &bull; {inq.client?.email}{" "}
                            {inq.client?.phone ? `(${inq.client.phone})` : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded border border-[var(--border-line)] bg-[var(--bg-card)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)]">
                            {inq.budget_range}
                          </span>
                          <span
                            className={`rounded px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                              inq.status === "replied"
                                ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            }`}
                          >
                            {inq.status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 font-mono text-xs text-[var(--text-secondary)] sm:grid-cols-2">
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

                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        <strong>Requirements:</strong> {inq.scope_details}
                      </p>

                      <div className="pt-2">
                        {inq.status === "replied" ? (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700">
                            <CheckCircle className="size-4" /> Proposal
                            dispatched by Dev Team
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenReplyModal(inq)}
                            className="inline-flex items-center gap-2 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold tracking-wider text-[var(--bg-canvas)] uppercase transition-opacity hover:opacity-90"
                          >
                            Review &amp; Compose Reply Proposal{" "}
                            <Send className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dev Review & Reply Modal */}
            {replyInquiryId && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                <div className="w-full max-w-2xl space-y-4 rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                      Review &amp; Compose Tailored Proposal Email
                    </h4>
                    <button
                      type="button"
                      onClick={() => setReplyInquiryId(null)}
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-reply-subject"
                      className="mb-1 block text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase"
                    >
                      Subject Line
                    </label>
                    <input
                      id="admin-reply-subject"
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="w-full rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-reply-body"
                      className="mb-1 block text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase"
                    >
                      Email Body Proposal
                    </label>
                    <textarea
                      id="admin-reply-body"
                      rows={8}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      className="w-full rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-3 border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() => setReplyInquiryId(null)}
                      className="rounded-md border border-[var(--border-line)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] uppercase"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      disabled={replying}
                      onClick={() => {
                        const inq = inquiries.find(
                          (i) => i.id === replyInquiryId,
                        );
                        if (inq) handleSendDevReply(inq);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-primary)] px-5 py-2 text-xs font-semibold tracking-wider text-[var(--bg-canvas)] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {replying ? "Dispatching..." : "Send Proposal via Resend"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Scene 2: Outbound Engine */}
        {activeTab === "scene2" && (
          <div className="mt-8 space-y-6">
            {scene2Notice && (
              <div className="rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] p-4 text-xs font-medium text-[var(--text-primary)]">
                {scene2Notice}
              </div>
            )}

            {/* CSV Ingestion Box */}
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                    1. Structured Lead CSV Ingestion
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Paste local prospect CSV rows containing headers:{" "}
                    <code>
                      company_name,owner_name,contact_email,contact_phone,has_website,current_website_url,business_type,location,notes_and_pain_points
                    </code>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={ingesting}
                  onClick={handleCsvIngest}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold tracking-wider text-[var(--bg-canvas)] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  <Upload className="size-3.5" />
                  {ingesting ? "Ingesting..." : "Ingest & Validate CSV"}
                </button>
              </div>

              <textarea
                rows={5}
                value={csvText}
                placeholder="company_name,owner_name,contact_email,contact_phone,has_website,current_website_url,business_type,location,notes_and_pain_points"
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            {/* Leads Queue & LLM Pitch Generator */}
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <h3 className="mb-2 font-serif text-lg font-bold text-[var(--text-primary)]">
                2. Outbound Leads &amp; Agentic LLM Pitch Engine ({leads.length}
                )
              </h3>
              <p className="mb-6 text-xs text-[var(--text-secondary)]">
                All records query live from the Supabase{" "}
                <code>outbound_leads</code> and <code>outbound_pitches</code>{" "}
                tables.
              </p>

              {loadingLeads ? (
                <div className="flex items-center justify-center gap-2 py-12 text-center text-xs text-[var(--text-secondary)]">
                  <Loader2 className="size-4 animate-spin" /> Loading leads from
                  Supabase...
                </div>
              ) : leads.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border-line)] py-8 text-center text-xs text-[var(--text-secondary)]">
                  No leads in the database yet. Paste CSV rows above to ingest
                  your first campaign!
                </div>
              ) : (
                <div className="space-y-6">
                  {leads.map((lead) => {
                    const latestPitch =
                      lead.pitches && lead.pitches.length > 0
                        ? lead.pitches[0]
                        : null;

                    return (
                      <div
                        key={lead.id}
                        className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-5"
                      >
                        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 md:flex-row md:items-center">
                          <div>
                            <span className="font-serif text-base font-bold text-[var(--text-primary)]">
                              {lead.company_name}
                            </span>
                            <span className="ml-3 font-mono text-xs text-[var(--text-secondary)]">
                              {lead.owner_name
                                ? `${lead.owner_name} &bull; `
                                : ""}
                              {lead.location} &bull; {lead.business_type}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                                lead.has_website
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-purple-100 text-purple-800"
                              }`}
                            >
                              {lead.has_website ? "HAS WEBSITE" : "NO WEBSITE"}
                            </span>
                            <span className="rounded border border-[var(--border-line)] bg-[var(--bg-card)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)]">
                              {lead.status.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="text-xs text-[var(--text-secondary)]">
                          <strong>Observed Pain Points:</strong>{" "}
                          {lead.notes_and_pain_points || "None"}
                        </div>

                        {/* Generated Pitch View */}
                        {latestPitch ? (
                          <div className="space-y-2 rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] p-4">
                            <div className="flex items-center justify-between">
                              <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[var(--text-primary)] uppercase">
                                Strategy: {latestPitch.pitch_angle} &bull;{" "}
                                {latestPitch.llm_model}
                              </span>
                              {latestPitch.status === "sent" ? (
                                <span className="flex items-center gap-1 text-xs font-semibold text-green-700">
                                  <CheckCircle className="size-3.5" />{" "}
                                  Dispatched
                                </span>
                              ) : null}
                            </div>

                            <div className="text-xs font-bold text-[var(--text-primary)]">
                              Subject: {latestPitch.subject}
                            </div>
                            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs whitespace-pre-line text-[var(--text-secondary)]">
                              {latestPitch.body}
                            </div>

                            {latestPitch.status !== "sent" && (
                              <div className="flex justify-end pt-2">
                                <button
                                  type="button"
                                  disabled={
                                    dispatchingPitchId === latestPitch.id
                                  }
                                  onClick={() =>
                                    handleDispatchPitch(
                                      latestPitch.id,
                                      lead.contact_email,
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold tracking-wider text-[var(--bg-canvas)] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                                >
                                  <Send className="size-3.5" />
                                  {dispatchingPitchId === latestPitch.id
                                    ? "Sending..."
                                    : "Approve & Dispatch via Resend"}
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
                              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold tracking-wider text-[var(--bg-canvas)] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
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
        )}
      </div>
    </div>
  );
}
