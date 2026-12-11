import type { Session } from "@supabase/supabase-js";
import {
  Award,
  CheckCircle,
  FolderKanban,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Upload,
} from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLoginGate, {
  ALLOWED_ADMIN_EMAILS,
  resolveDevDisplayName,
} from "@/components/AdminLoginGate";
import AdminPortfolioTab from "@/components/AdminPortfolioTab";
import {
  getInboundInquiriesAction,
  type InquiryLifecycleStatus,
  sendDevReplyAction,
  updateInquiryStatusAction,
} from "@/lib/services/inbound";
import {
  dispatchOutboundPitchAction,
  generatePitchForLeadAction,
  getOutboundLeadsAction,
  parseAndIngestCsvAction,
  updatePitchStatusAction,
} from "@/lib/services/outbound";
import {
  createPortfolioItemAction,
  getAllPortfolioItemsAction,
  type PortfolioItemRecord,
} from "@/lib/services/portfolio";
import { supabase } from "@/lib/supabase/client";

interface InquiryRecord {
  id: string;
  client_id: string;
  business_type: string;
  project_type: string;
  budget_range: string;
  target_timeline?: string;
  scope_details: string;
  status: InquiryLifecycleStatus;
  reviewed_by?: string | null;
  replied_by?: string | null;
  approved_by?: string | null;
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
    approved_by?: string | null;
    dispatched_by?: string | null;
  }>;
}

const SAMPLE_CSV_TEMPLATE = `company_name,owner_name,contact_email,contact_phone,has_website,current_website_url,business_type,location,notes_and_pain_points
`;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<"scene1" | "scene2" | "portfolio">(
    "scene1",
  );

  // Scene 1: Inbound Inquiries state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [replyInquiryId, setReplyInquiryId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);
  const [updatingInquiryId, setUpdatingInquiryId] = useState<string | null>(
    null,
  );
  const [scene1Notice, setScene1Notice] = useState("");

  // Promote to Portfolio modal state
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
  const [promoting, setPromoting] = useState(false);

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

  // Portfolio Tab state
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItemRecord[]>(
    [],
  );
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [portfolioNotice, setPortfolioNotice] = useState("");

  useEffect(() => {
    let mounted = true;

    const validateSession = async (nextSession: Session | null) => {
      if (!mounted) return;
      if (!nextSession?.user?.email) {
        setSession(null);
        setAuthChecking(false);
        return;
      }

      const emailLower = nextSession.user.email.toLowerCase();
      if (!ALLOWED_ADMIN_EMAILS.has(emailLower)) {
        await supabase.auth.signOut();
        if (mounted) {
          setSession(null);
          setAuthError(
            "Access is restricted to the 2 authorized LocalHost Studio developer accounts.",
          );
          setAuthChecking(false);
        }
        return;
      }

      setAuthError("");
      setSession(nextSession);
      setAuthChecking(false);
    };

    supabase.auth.getSession().then(({ data }) => {
      validateSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        validateSession(nextSession);
      },
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const devName = resolveDevDisplayName(
    session?.user?.email,
    session?.user?.user_metadata?.name,
  );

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

  const fetchPortfolio = useCallback(async () => {
    setLoadingPortfolio(true);
    const res = await getAllPortfolioItemsAction();
    if (res.success && res.data) {
      setPortfolioItems(res.data);
    }
    setLoadingPortfolio(false);
  }, []);

  useEffect(() => {
    if (!session) return;
    fetchInquiries();
    fetchLeads();
    fetchPortfolio();
  }, [session, fetchInquiries, fetchLeads, fetchPortfolio]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--bg-canvas)">
        <Loader2 className="size-6 animate-spin text-(--text-secondary)" />
      </div>
    );
  }

  if (!session) {
    return <AdminLoginGate initialError={authError} />;
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleOpenReplyModal = (inq: InquiryRecord) => {
    const clientName = inq.client?.name || "Client";
    const company = inq.client?.company_name || "your business";
    setReplyInquiryId(inq.id);
    setReplySubject(
      `LocalHost Studio Technical Proposal: ${company} Web Project`,
    );
    setReplyBody(
      `Hi ${clientName},\n\nThank you for reaching out to LocalHost Studio. RickSnap and VictorBravo9er have reviewed your requirements for ${company}.\n\nBased on your project scope, we recommend a fast, mobile-first Vite & React architecture with clean WhatsApp/UPI workflows and streamlined client capture.\n\nWe would be glad to share a proposal roadmap with you. Are you available for a brief 15-minute call this week?\n\nBest regards,\n${devName} (LocalHost Studio)\nhttps://localhoststudio.app`,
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
      setScene1Notice(
        `Proposal dispatched to ${inq.client.email} by ${devName}.`,
      );
      await fetchInquiries();
    } else {
      setScene1Notice(`Error: ${res.error}`);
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
      setScene1Notice(
        `Inquiry for ${inq.client?.company_name || "client"} marked ${nextStatus} by ${devName}.`,
      );
      await fetchInquiries();
    } else {
      setScene1Notice(`Error updating status: ${res.error}`);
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
  };

  const handlePromoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteInquiry) return;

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
      live_url: promoteUrl.trim() || null,
      sort_order: portfolioItems.length + 1,
      is_published: true,
    });
    setPromoting(false);

    if (res.success) {
      setPromoteInquiry(null);
      setScene1Notice(
        `Promoted "${promoteTitle}" to live portfolio (approved by ${devName}).`,
      );
      await fetchPortfolio();
    } else {
      setScene1Notice(`Failed to promote to portfolio: ${res.error}`);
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
      setScene2Notice(`Pitch marked ${status} by ${devName}.`);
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
      setScene2Notice(
        `Dispatched pitch email to ${leadEmail || "lead"} by ${devName}.`,
      );
      await fetchLeads();
    } else {
      setScene2Notice(`Dispatch failed: ${res.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-(--bg-canvas) p-6 md:p-12">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-(--border-subtle) pb-8 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-serif text-2xl font-bold text-(--text-primary)">
                LocalHost Studio
              </span>
              <span className="rounded-full border border-(--border-line) bg-(--bg-surface) px-3 py-0.5 font-mono text-xs font-medium text-(--text-secondary)">
                Admin Control Room
              </span>
              <span className="rounded-full border border-(--border-line) bg-(--bg-card) px-3 py-0.5 font-mono text-xs font-semibold text-(--text-primary)">
                Signed in: {devName}
              </span>
            </div>
            <p className="mt-1 text-sm text-(--text-secondary)">
              Inbound Review &bull; Outbound Pitch Approvals &bull; Portfolio
              Lifecycle
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                fetchInquiries();
                fetchLeads();
                fetchPortfolio();
              }}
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
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-medium text-(--text-secondary) transition-colors hover:text-red-700"
            >
              <LogOut className="size-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="mt-8 flex flex-wrap gap-6 border-b border-(--border-subtle) pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("scene1")}
            className={`flex items-center gap-2 pb-2 text-sm font-semibold transition-colors ${
              activeTab === "scene1"
                ? "border-b-2 border-(--text-primary) text-(--text-primary)"
                : "text-(--text-secondary) hover:text-(--text-primary)"
            }`}
          >
            <Mail className="size-4" /> Scene 1: Inbound Intake
            <span className="ml-1 rounded-full bg-(--bg-surface) px-2 py-0.5 font-mono text-[11px]">
              {inquiries.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scene2")}
            className={`flex items-center gap-2 pb-2 text-sm font-semibold transition-colors ${
              activeTab === "scene2"
                ? "border-b-2 border-(--text-primary) text-(--text-primary)"
                : "text-(--text-secondary) hover:text-(--text-primary)"
            }`}
          >
            <Sparkles className="size-4" /> Scene 2: Outbound Pitches
            <span className="ml-1 rounded-full bg-(--bg-surface) px-2 py-0.5 font-mono text-[11px]">
              {leads.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("portfolio")}
            className={`flex items-center gap-2 pb-2 text-sm font-semibold transition-colors ${
              activeTab === "portfolio"
                ? "border-b-2 border-(--text-primary) text-(--text-primary)"
                : "text-(--text-secondary) hover:text-(--text-primary)"
            }`}
          >
            <FolderKanban className="size-4" /> Portfolio Items
            <span className="ml-1 rounded-full bg-(--bg-surface) px-2 py-0.5 font-mono text-[11px]">
              {portfolioItems.length}
            </span>
          </button>
        </div>

        {/* Scene 1: Inbound Review */}
        {activeTab === "scene1" && (
          <div className="mt-8 space-y-6">
            {scene1Notice && (
              <div className="rounded-md border border-(--border-line) bg-(--bg-card) p-4 text-xs font-medium text-(--text-primary)">
                {scene1Notice}
              </div>
            )}

            <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
              <h3 className="mb-4 font-serif text-lg font-bold text-(--text-primary)">
                Inbound Inquiries Queue ({inquiries.length})
              </h3>

              {loadingInquiries ? (
                <div className="flex items-center justify-center gap-2 py-12 text-center text-xs text-(--text-secondary)">
                  <Loader2 className="size-4 animate-spin" /> Loading inquiries
                  from Supabase...
                </div>
              ) : inquiries.length === 0 ? (
                <div className="rounded-lg border border-dashed border-(--border-line) py-12 text-center text-xs text-(--text-secondary)">
                  <Inbox className="mx-auto mb-2 size-8 opacity-50" />
                  No inbound inquiries in the database yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="space-y-3 rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-5"
                    >
                      <div className="flex flex-col justify-between gap-2 border-b border-(--border-subtle) pb-3 md:flex-row md:items-center">
                        <div>
                          <span className="font-serif text-base font-bold text-(--text-primary)">
                            {inq.client?.company_name || "Unknown Company"}
                          </span>
                          <span className="ml-3 font-mono text-xs text-(--text-secondary)">
                            {inq.client?.name} &bull; {inq.client?.email}{" "}
                            {inq.client?.phone ? `(${inq.client.phone})` : ""}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-0.5 font-mono text-[11px] text-(--text-primary)">
                            {inq.budget_range}
                          </span>
                          <span
                            className={`rounded px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                              inq.status === "completed" ||
                              inq.status === "replied"
                                ? "bg-green-100 text-green-800"
                                : inq.status === "in_progress"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {inq.status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 font-mono text-xs text-(--text-secondary) sm:grid-cols-2">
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
                        <strong>Requirements:</strong> {inq.scope_details}
                      </p>

                      {(inq.reviewed_by ||
                        inq.replied_by ||
                        inq.approved_by) && (
                        <div className="flex flex-wrap gap-3 font-mono text-[11px] text-(--text-secondary)">
                          {inq.reviewed_by && (
                            <span>Reviewed by: {inq.reviewed_by}</span>
                          )}
                          {inq.replied_by && (
                            <span>Replied by: {inq.replied_by}</span>
                          )}
                          {inq.approved_by && (
                            <span>Approved by: {inq.approved_by}</span>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        {inq.status !== "replied" &&
                          inq.status !== "completed" && (
                            <button
                              type="button"
                              onClick={() => handleOpenReplyModal(inq)}
                              className="inline-flex items-center gap-2 rounded-md bg-(--text-primary) px-3.5 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90"
                            >
                              Compose Reply <Send className="size-3.5" />
                            </button>
                          )}

                        {inq.status !== "in_progress" &&
                          inq.status !== "completed" && (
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

                        {inq.status !== "completed" && (
                          <button
                            type="button"
                            disabled={updatingInquiryId === inq.id}
                            onClick={() =>
                              handleTransitionInquiry(inq, "completed")
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-(--border-line) bg-(--bg-card) px-3 py-2 text-xs font-semibold text-green-800 hover:bg-(--bg-surface) disabled:opacity-50"
                          >
                            <CheckCircle className="size-3.5" /> Mark Completed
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
                  ))}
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
                      className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2 font-mono text-xs text-(--text-primary)"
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
                        const target = inquiries.find(
                          (i) => i.id === replyInquiryId,
                        );
                        if (target) handleSendDevReply(target);
                      }}
                      className="inline-flex items-center gap-2 rounded-md bg-(--text-primary) px-5 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {replying && (
                        <Loader2 className="size-3.5 animate-spin" />
                      )}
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
                        className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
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
                        className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 font-mono text-sm"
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
                        className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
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
                        className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="promote-url"
                      className="mb-1 block text-xs font-semibold uppercase"
                    >
                      Live URL
                    </label>
                    <input
                      id="promote-url"
                      type="url"
                      value={promoteUrl}
                      onChange={(e) => setPromoteUrl(e.target.value)}
                      className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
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
                      className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="promote-summary"
                      className="mb-1 block text-xs font-semibold uppercase"
                    >
                      Public Summary *
                    </label>
                    <textarea
                      id="promote-summary"
                      required
                      rows={3}
                      value={promoteSummary}
                      onChange={(e) => setPromoteSummary(e.target.value)}
                      className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setPromoteInquiry(null)}
                      className="rounded-md border border-(--border-line) px-4 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={promoting}
                      className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-5 py-2 text-xs font-semibold text-(--bg-canvas) uppercase disabled:opacity-50"
                    >
                      {promoting && (
                        <Loader2 className="size-3.5 animate-spin" />
                      )}
                      {promoting ? "Publishing..." : "Publish to Portfolio"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Scene 2: Outbound CSV Ingestion & Agentic Pitch Engine */}
        {activeTab === "scene2" && (
          <div className="mt-8 space-y-6">
            {scene2Notice && (
              <div className="rounded-md border border-(--border-line) bg-(--bg-card) p-4 text-xs font-medium text-(--text-primary)">
                {scene2Notice}
              </div>
            )}

            <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
              <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-center">
                <div>
                  <h3 className="font-serif text-lg font-bold text-(--text-primary)">
                    Ingest Local Business Leads via CSV
                  </h3>
                  <p className="text-xs text-(--text-secondary)">
                    Paste structured CSV leads to validate with Zod and insert
                    into Supabase.
                  </p>
                </div>
              </div>

              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) p-3 font-mono text-xs text-(--text-primary)"
                placeholder="Paste CSV rows here..."
              />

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

            <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm">
              <h3 className="mb-2 font-serif text-lg font-bold text-(--text-primary)">
                Outbound Leads &amp; AI Pitch Approvals ({leads.length})
              </h3>
              <p className="mb-6 text-xs text-(--text-secondary)">
                Shared queue across RickSnap &amp; VictorBravo9er. Approve
                drafts before dispatching.
              </p>

              {loadingLeads ? (
                <div className="flex items-center justify-center gap-2 py-12 text-center text-xs text-(--text-secondary)">
                  <Loader2 className="size-4 animate-spin" /> Loading leads from
                  Supabase...
                </div>
              ) : leads.length === 0 ? (
                <div className="rounded-lg border border-dashed border-(--border-line) py-8 text-center text-xs text-(--text-secondary)">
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
                        className="space-y-4 rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-5"
                      >
                        <div className="flex flex-col justify-between gap-2 border-b border-(--border-subtle) pb-3 md:flex-row md:items-center">
                          <div>
                            <span className="font-serif text-base font-bold text-(--text-primary)">
                              {lead.company_name}
                            </span>
                            <span className="ml-3 font-mono text-xs text-(--text-secondary)">
                              {lead.owner_name ? `${lead.owner_name} • ` : ""}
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
                            <span className="rounded border border-(--border-line) bg-(--bg-card) px-2.5 py-0.5 font-mono text-[11px] text-(--text-primary)">
                              {lead.status.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="text-xs text-(--text-secondary)">
                          <strong>Observed Pain Points:</strong>{" "}
                          {lead.notes_and_pain_points || "None"}
                        </div>

                        {latestPitch ? (
                          <div className="space-y-2 rounded-md border border-(--border-line) bg-(--bg-card) p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="rounded bg-(--bg-surface) px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-(--text-primary) uppercase">
                                Strategy: {latestPitch.pitch_angle} &bull;{" "}
                                {latestPitch.llm_model} &bull;{" "}
                                {latestPitch.status}
                              </span>
                              <div className="flex items-center gap-3 font-mono text-[11px] text-(--text-secondary)">
                                {latestPitch.approved_by && (
                                  <span>
                                    Approved by: {latestPitch.approved_by}
                                  </span>
                                )}
                                {latestPitch.dispatched_by && (
                                  <span>
                                    Dispatched by: {latestPitch.dispatched_by}
                                  </span>
                                )}
                                {latestPitch.status === "sent" && (
                                  <span className="flex items-center gap-1 font-sans text-xs font-semibold text-green-700">
                                    <CheckCircle className="size-3.5" />{" "}
                                    Dispatched
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-xs font-bold text-(--text-primary)">
                              Subject: {latestPitch.subject}
                            </div>
                            <div className="rounded border border-(--border-subtle) bg-(--bg-canvas) p-3 font-mono text-xs whitespace-pre-line text-(--text-secondary)">
                              {latestPitch.body}
                            </div>

                            {latestPitch.status !== "sent" && (
                              <div className="flex flex-wrap justify-end gap-2 pt-2">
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
                                      className="inline-flex items-center gap-1 rounded-md border border-(--border-line) bg-(--bg-surface) px-3 py-2 text-xs font-semibold text-green-800 hover:opacity-90"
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
                                      className="inline-flex items-center gap-1 rounded-md border border-(--border-line) bg-(--bg-surface) px-3 py-2 text-xs font-semibold text-red-700 hover:opacity-90"
                                    >
                                      <ThumbsDown className="size-3.5" /> Reject
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  disabled={
                                    dispatchingPitchId === latestPitch.id ||
                                    latestPitch.status === "rejected"
                                  }
                                  onClick={() =>
                                    handleDispatchPitch(
                                      latestPitch.id,
                                      lead.contact_email,
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-4 py-2 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                                >
                                  <Send className="size-3.5" />
                                  {dispatchingPitchId === latestPitch.id
                                    ? "Sending..."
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
        )}

        {/* Portfolio Management Tab */}
        {activeTab === "portfolio" && (
          <>
            {portfolioNotice && (
              <div className="mt-6 rounded-md border border-(--border-line) bg-(--bg-card) p-4 text-xs font-medium text-(--text-primary)">
                {portfolioNotice}
              </div>
            )}
            <AdminPortfolioTab
              items={portfolioItems}
              loading={loadingPortfolio}
              onRefresh={fetchPortfolio}
              onNotice={setPortfolioNotice}
            />
          </>
        )}
      </div>
    </div>
  );
}
