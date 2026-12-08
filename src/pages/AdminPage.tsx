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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-[var(--border-subtle)] gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-serif text-2xl font-bold text-[var(--text-primary)]">
                R&amp;V Studio
              </span>
              <span className="rounded-full bg-[var(--bg-surface)] px-3 py-0.5 text-xs font-mono font-medium text-[var(--text-secondary)] border border-[var(--border-line)]">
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
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
            </button>
            <Link
              to="/"
              className="rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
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
            <Mail className="h-4 w-4" /> Scene 1: Inbound Intake &amp; Dev
            Review
            <span className="ml-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-mono">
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
            <Sparkles className="h-4 w-4" /> Scene 2: Outbound CSV &amp; Agentic
            LLM Pitch Engine
            <span className="ml-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-mono">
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
              <h3 className="font-serif text-lg font-bold text-[var(--text-primary)] mb-4">
                Inbound Inquiries Queue ({inquiries.length})
              </h3>

              {loadingInquiries ? (
                <div className="py-12 text-center text-xs text-[var(--text-secondary)] flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading inquiries
                  from Supabase...
                </div>
              ) : inquiries.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-[var(--border-line)] rounded-lg text-xs text-[var(--text-secondary)]">
                  <Inbox className="mx-auto h-8 w-8 mb-2 opacity-50" />
                  No inbound inquiries in the database yet. Fill out the project
                  intake form on the portfolio page to test!
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-5 space-y-3"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                        <div>
                          <span className="font-serif text-base font-bold text-[var(--text-primary)]">
                            {inq.client?.company_name || "Unknown Company"}
                          </span>
                          <span className="ml-3 text-xs text-[var(--text-secondary)] font-mono">
                            {inq.client?.name} &bull; {inq.client?.email}{" "}
                            {inq.client?.phone ? `(${inq.client.phone})` : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[var(--bg-card)] border border-[var(--border-line)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--text-primary)]">
                            {inq.budget_range}
                          </span>
                          <span
                            className={`rounded px-2.5 py-0.5 text-[11px] font-mono font-bold ${
                              inq.status === "replied"
                                ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            }`}
                          >
                            {inq.status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-secondary)] font-mono">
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

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        <strong>Requirements:</strong> {inq.scope_details}
                      </p>

                      <div className="pt-2">
                        {inq.status === "replied" ? (
                          <div className="inline-flex items-center gap-1.5 text-xs text-green-700 font-semibold">
                            <CheckCircle className="h-4 w-4" /> Proposal
                            dispatched by Dev Team
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenReplyModal(inq)}
                            className="inline-flex items-center gap-2 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
                          >
                            Review &amp; Compose Reply Proposal{" "}
                            <Send className="h-3.5 w-3.5" />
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
                <div className="w-full max-w-2xl rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-xl space-y-4">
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
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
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
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
                    >
                      Email Body Proposal
                    </label>
                    <textarea
                      id="admin-reply-body"
                      rows={8}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      className="w-full rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none font-mono"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => setReplyInquiryId(null)}
                      className="rounded-md border border-[var(--border-line)] px-4 py-2 text-xs font-semibold uppercase text-[var(--text-secondary)]"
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
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-primary)] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity disabled:opacity-50"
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
              <div className="flex items-center justify-between mb-4">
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
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {ingesting ? "Ingesting..." : "Ingest & Validate CSV"}
                </button>
              </div>

              <textarea
                rows={5}
                value={csvText}
                placeholder="company_name,owner_name,contact_email,contact_phone,has_website,current_website_url,business_type,location,notes_and_pain_points"
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-md border border-[var(--border-line)] bg-[var(--bg-canvas)] p-3 text-xs font-mono text-[var(--text-primary)] outline-none"
              />
            </div>

            {/* Leads Queue & LLM Pitch Generator */}
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-[var(--text-primary)] mb-2">
                2. Outbound Leads &amp; Agentic LLM Pitch Engine ({leads.length}
                )
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mb-6">
                All records query live from the Supabase{" "}
                <code>outbound_leads</code> and <code>outbound_pitches</code>{" "}
                tables.
              </p>

              {loadingLeads ? (
                <div className="py-12 text-center text-xs text-[var(--text-secondary)] flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading leads
                  from Supabase...
                </div>
              ) : leads.length === 0 ? (
                <div className="text-center py-8 text-xs text-[var(--text-secondary)] border border-dashed border-[var(--border-line)] rounded-lg">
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
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 p-5 space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                          <div>
                            <span className="font-serif text-base font-bold text-[var(--text-primary)]">
                              {lead.company_name}
                            </span>
                            <span className="ml-3 text-xs text-[var(--text-secondary)] font-mono">
                              {lead.owner_name
                                ? `${lead.owner_name} &bull; `
                                : ""}
                              {lead.location} &bull; {lead.business_type}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded px-2.5 py-0.5 text-[11px] font-mono font-bold ${
                                lead.has_website
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-purple-100 text-purple-800"
                              }`}
                            >
                              {lead.has_website ? "HAS WEBSITE" : "NO WEBSITE"}
                            </span>
                            <span className="rounded bg-[var(--bg-card)] border border-[var(--border-line)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--text-primary)]">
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
                          <div className="rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-primary)]">
                                Strategy: {latestPitch.pitch_angle} &bull;{" "}
                                {latestPitch.llm_model}
                              </span>
                              {latestPitch.status === "sent" ? (
                                <span className="text-xs font-semibold text-green-700 flex items-center gap-1">
                                  <CheckCircle className="h-3.5 w-3.5" />{" "}
                                  Dispatched
                                </span>
                              ) : null}
                            </div>

                            <div className="text-xs font-bold text-[var(--text-primary)]">
                              Subject: {latestPitch.subject}
                            </div>
                            <div className="text-xs text-[var(--text-secondary)] whitespace-pre-line font-mono bg-[var(--bg-canvas)] p-3 rounded border border-[var(--border-subtle)]">
                              {latestPitch.body}
                            </div>

                            {latestPitch.status !== "sent" && (
                              <div className="pt-2 flex justify-end">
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
                                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity disabled:opacity-50"
                                >
                                  <Send className="h-3.5 w-3.5" />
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
                              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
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
