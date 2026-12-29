import type { Session } from "@supabase/supabase-js";
import {
  FolderKanban,
  Loader2,
  Mail,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminLoginGate, {
  isAdminUser,
  resolveDevDisplayName,
} from "@/components/AdminLoginGate";
import AdminPortfolioTab from "@/components/AdminPortfolioTab";
import AdminAuditTab from "@/components/admin/AdminAuditTab";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminInboundTab from "@/components/admin/AdminInboundTab";
import AdminNotificationBell from "@/components/admin/AdminNotificationBell";
import AdminOutboundTab from "@/components/admin/AdminOutboundTab";
import AdminStatsBar from "@/components/admin/AdminStatsBar";
import AdminToastStack from "@/components/admin/AdminToastStack";
import {
  type AdminNotification,
  type AdminNotificationSeverity,
  createNotificationEntry,
  inferNotificationSeverity,
  loadStoredNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  prependNotification,
  saveStoredNotifications,
} from "@/components/admin/adminNotifications";
import { ERROR_BANNER_CLASS } from "@/components/admin/adminUtils";
import { getAuditLogsAction } from "@/lib/services/audit";
import {
  getInboundInquiriesAction,
  type InquiryRecord,
} from "@/lib/services/inbound";
import {
  getOutboundLeadsAction,
  type OutboundLeadRecord,
} from "@/lib/services/outbound";
import {
  getAllPortfolioItemsAction,
  type PortfolioItemRecord,
} from "@/lib/services/portfolio";
import { supabase } from "@/lib/supabase/client";

type AdminTab = "scene1" | "scene2" | "portfolio" | "audit";

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("scene1");

  // Scene 1: Inbound Inquiries state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [inquiriesError, setInquiriesError] = useState("");

  // Scene 2: Outbound Leads state
  const [leads, setLeads] = useState<OutboundLeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [leadsError, setLeadsError] = useState("");

  // Portfolio Tab state
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItemRecord[]>(
    [],
  );
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [portfolioError, setPortfolioError] = useState("");

  // Toast notifications & localStorage history
  const [notifications, setNotifications] = useState<AdminNotification[]>(() =>
    loadStoredNotifications(),
  );
  const [toasts, setToasts] = useState<AdminNotification[]>([]);

  const notify = useCallback(
    (
      message: string,
      severity?: AdminNotificationSeverity,
      source = "Admin",
    ) => {
      const entry = createNotificationEntry({
        message,
        severity: severity ?? inferNotificationSeverity(message),
        source,
      });
      setNotifications((prev) => {
        const next = prependNotification(prev, entry);
        saveStoredNotifications(next);
        return next;
      });
      setToasts((prev) => [entry, ...prev].slice(0, 4));
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleMarkNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = markNotificationRead(prev, id);
      saveStoredNotifications(next);
      return next;
    });
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = markAllNotificationsRead(prev);
      saveStoredNotifications(next);
      return next;
    });
  }, []);

  const handleClearNotifications = useCallback(() => {
    setNotifications([]);
    saveStoredNotifications([]);
  }, []);

  // Audit KPI + refresh signal
  const [failedAuditCount, setFailedAuditCount] = useState<number | null>(null);
  const [auditRefreshSignal, setAuditRefreshSignal] = useState(0);

  useEffect(() => {
    let mounted = true;

    const validateSession = async (nextSession: Session | null) => {
      if (!mounted) return;
      if (!nextSession?.user) {
        setSession(null);
        setAuthChecking(false);
        return;
      }

      if (!isAdminUser(nextSession.user)) {
        await supabase.auth.signOut();
        if (mounted) {
          setSession(null);
          setAuthError(
            "Access is restricted to authorized LocalHost Studio administrator accounts.",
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
    setInquiriesError("");
    const res = await getInboundInquiriesAction();
    if (res.success) {
      setInquiries(res.data);
    } else {
      setInquiriesError(res.error || "Failed to load inbound inquiries.");
    }
    setLoadingInquiries(false);
  }, []);

  const fetchLeads = useCallback(async () => {
    setLoadingLeads(true);
    setLeadsError("");
    const res = await getOutboundLeadsAction();
    if (res.success) {
      setLeads(res.data);
    } else {
      setLeadsError(res.error || "Failed to load outbound leads.");
    }
    setLoadingLeads(false);
  }, []);

  const fetchPortfolio = useCallback(async () => {
    setLoadingPortfolio(true);
    setPortfolioError("");
    const res = await getAllPortfolioItemsAction();
    if (res.success && res.data) {
      setPortfolioItems(res.data);
    } else {
      setPortfolioError(res.error || "Failed to load portfolio items.");
    }
    setLoadingPortfolio(false);
  }, []);

  const fetchFailedAuditCount = useCallback(async () => {
    const res = await getAuditLogsAction({
      status: "failed",
      page: 1,
      pageSize: 1,
    });
    if (res.success) {
      setFailedAuditCount(res.count);
    } else {
      setFailedAuditCount(null);
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    fetchInquiries();
    fetchLeads();
    fetchPortfolio();
    fetchFailedAuditCount();
  }, [
    session,
    fetchInquiries,
    fetchLeads,
    fetchPortfolio,
    fetchFailedAuditCount,
  ]);

  const kpis = useMemo(() => {
    const openInquiries = inquiries.filter(
      (i) => i.status !== "completed" && i.status !== "closed",
    ).length;
    const awaitingReply = inquiries.filter(
      (i) => i.status === "request",
    ).length;
    const pendingPitchDrafts = leads.filter((lead) => {
      const latest = lead.pitches?.[0];
      return latest?.status === "draft";
    }).length;
    const publishedPortfolio = portfolioItems.filter(
      (item) => item.is_published && item.status !== "archived",
    ).length;
    return {
      openInquiries,
      awaitingReply,
      pendingPitchDrafts,
      publishedPortfolio,
    };
  }, [inquiries, leads, portfolioItems]);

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

  const handleRefreshAll = () => {
    fetchInquiries();
    fetchLeads();
    fetchPortfolio();
    fetchFailedAuditCount();
    setAuditRefreshSignal((n) => n + 1);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: typeof Mail;
    badge?: number | null;
    badgeDanger?: boolean;
  }> = [
    {
      id: "scene1",
      label: "Inbound Intake",
      icon: Mail,
      badge: inquiries.length,
    },
    {
      id: "scene2",
      label: "Outbound Pitches",
      icon: Sparkles,
      badge: leads.length,
    },
    {
      id: "portfolio",
      label: "Portfolio Items",
      icon: FolderKanban,
      badge: portfolioItems.length,
    },
    {
      id: "audit",
      label: "Audit Logs",
      icon: ScrollText,
      badge: failedAuditCount,
      badgeDanger: (failedAuditCount ?? 0) > 0,
    },
  ];

  return (
    <div className="min-h-screen bg-(--bg-canvas) p-6 md:p-12">
      <div className="mx-auto max-w-6xl">
        <AdminHeader
          devName={devName}
          notificationBell={
            <AdminNotificationBell
              notifications={notifications}
              onMarkRead={handleMarkNotificationRead}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onClearAll={handleClearNotifications}
            />
          }
          onRefresh={handleRefreshAll}
          onSignOut={handleSignOut}
        />

        <AdminStatsBar
          openInquiries={kpis.openInquiries}
          awaitingReply={kpis.awaitingReply}
          pendingPitchDrafts={kpis.pendingPitchDrafts}
          failedAuditEvents={failedAuditCount}
          publishedPortfolio={kpis.publishedPortfolio}
        />

        {/* Tab Selector */}
        <nav
          aria-label="Admin sections"
          className="mt-8 flex flex-wrap gap-6 border-b border-(--border-subtle) pb-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-b-2 border-(--text-primary) text-(--text-primary)"
                    : "text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                <Icon className="size-4" /> {tab.label}
                {typeof tab.badge === "number" && (
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-[11px] ${
                      tab.badgeDanger
                        ? "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200"
                        : "bg-(--bg-surface) text-(--text-secondary)"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {activeTab === "scene1" && (
          <AdminInboundTab
            inquiries={inquiries}
            loading={loadingInquiries}
            error={inquiriesError}
            devName={devName}
            devEmail={session.user.email || ""}
            portfolioCount={portfolioItems.length}
            onNotice={(msg) => notify(msg, undefined, "Inbound")}
            onRefreshInquiries={fetchInquiries}
            onRefreshPortfolio={fetchPortfolio}
          />
        )}

        {activeTab === "scene2" && (
          <AdminOutboundTab
            leads={leads}
            loading={loadingLeads}
            error={leadsError}
            devName={devName}
            onNotice={(msg) => notify(msg, undefined, "Outbound")}
            onRefreshLeads={fetchLeads}
          />
        )}

        {activeTab === "portfolio" && (
          <>
            {portfolioError && (
              <div role="alert" className={`mt-6 ${ERROR_BANNER_CLASS}`}>
                Failed to load portfolio items: {portfolioError}
              </div>
            )}
            <AdminPortfolioTab
              items={portfolioItems}
              loading={loadingPortfolio}
              onRefresh={fetchPortfolio}
              onNotice={(msg) => notify(msg, undefined, "Portfolio")}
            />
          </>
        )}

        {activeTab === "audit" && (
          <AdminAuditTab
            refreshSignal={auditRefreshSignal}
            onFailedCountChange={setFailedAuditCount}
          />
        )}
      </div>

      <AdminToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
