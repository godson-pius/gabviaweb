"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import "./admin-v2.css";
import LanguagesManager from "./LanguagesManager";

type Section = "overview" | "users" | "messaging" | "revenue" | "feedback" | "languages" | "insights";
type TrendPoint = { label: string; activeUsers: number; messages: number; signups?: number };
type UserSummary = { id: string; name: string; username: string; language: string; points: number; status: string; createdAt: string | null; updatedAt: string | null; lastActive: string | null; messages: number; textMessages: number; voiceMessages: number; conversations: number; translations: number; referralCode: string; referredBy: string; referredById: string | null; referrals: number; bonusPlan: string; signupPosition: number | null };
type WaitlistEntry = { id: string; name: string; email: string; country: string; language: string; useCase: string; source: string; status: string; createdAt: string | null };
type CurrencyTotal = { currency: string; amount: number; transactions: number };
type PaymentTransaction = { id: string; provider: string; store: string; productId: string; points: number | null; amount: number | null; settledAmount: number | null; currency: string; status: string; createdAt: string; customer: string; userId: string; reference: string; transactionId: string; isTest: boolean };
type InsightMetric = { label: string; value: number };
type DashboardInsights = { retention: Array<{ label: string; retained: number; eligible: number; rate: number }>; funnel: InsightMetric[]; features: InsightMetric[]; moderation: { activeUsers: number; suspendedUsers: number; reports: number | null }; system: { status: string; profileRecords: number; messageRecords: number; conversationRecords: number; translationRecords: number; paymentProviders: Array<{ name: string; configured: boolean }> } };
type AuditLog = { id: string; action: string; adminEmail: string; userId: string; createdAt: string | null; ipAddress: string; location: string; operatingSystem: string; browser: string; userAgent: string };
type FeedbackItem = { id: string; ticketId: string; subject: string; message: string; category: string; status: string; name: string; email: string; userId: string; createdAt: string | null; source: string };

type DashboardData = {
  adminEmail: string;
  adminRole: string;
  lastUpdated: string;
  warnings: string[];
  metrics: {
    totalUsers: number;
    dau: number;
    mau: number;
    activeRate: number;
    totalMessages: number;
    messagesThisMonth: number;
    totalConversations: number;
    groupConversations: number;
    directConversations: number;
    totalTranslations: number;
    referredUsers: number;
    totalGabPoints: number;
    grossRevenue: number;
    settledRevenue: number;
    grossRevenueByCurrency: CurrencyTotal[];
    settledRevenueByCurrency: CurrencyTotal[];
    paidTransactions: number;
    waitlistCount: number;
    totalFeedback: number;
    newFeedbackCount: number;
    inProgressFeedbackCount: number;
    resolvedFeedbackCount: number;
    pwaInstalls: number;
    pwaInstallsIos: number;
    pwaInstallsAndroid: number;
    pwaInstallsDesktop: number;
    pwaInstallsThisWeek: number;
  };
  trends: {
    daily: TrendPoint[];
    monthly: TrendPoint[];
    revenue: Array<{ month: string; label: string; gross: number; settled: number; count: number; byCurrency: CurrencyTotal[]; settledByCurrency: CurrencyTotal[] }>;
  };
  breakdowns: {
    languages: Array<{ name: string; users: number }>;
    providers: Array<{ provider: string; transactions: number; gross: number; settled: number; grossByCurrency: CurrencyTotal[]; settledByCurrency: CurrencyTotal[] }>;
  };
  recentUsers: UserSummary[];
  users: UserSummary[];
  waitlist: WaitlistEntry[];
  paymentTransactions: PaymentTransaction[];
  insights: DashboardInsights;
  auditLogs: AuditLog[];
  feedback: FeedbackItem[];
};

const emptyData: DashboardData = {
  adminEmail: "",
  adminRole: "owner",
  lastUpdated: "",
  warnings: [],
  metrics: { totalUsers: 0, dau: 0, mau: 0, activeRate: 0, totalMessages: 0, messagesThisMonth: 0, totalConversations: 0, groupConversations: 0, directConversations: 0, totalTranslations: 0, referredUsers: 0, totalGabPoints: 0, grossRevenue: 0, settledRevenue: 0, grossRevenueByCurrency: [], settledRevenueByCurrency: [], paidTransactions: 0, waitlistCount: 0, totalFeedback: 0, newFeedbackCount: 0, inProgressFeedbackCount: 0, resolvedFeedbackCount: 0, pwaInstalls: 0, pwaInstallsIos: 0, pwaInstallsAndroid: 0, pwaInstallsDesktop: 0, pwaInstallsThisWeek: 0 },
  trends: { daily: [], monthly: [], revenue: [] },
  breakdowns: { languages: [], providers: [] },
  recentUsers: [],
  users: [],
  waitlist: [],
  paymentTransactions: [],
  insights: { retention: [], funnel: [], features: [], moderation: { activeUsers: 0, suspendedUsers: 0, reports: null }, system: { status: "unknown", profileRecords: 0, messageRecords: 0, conversationRecords: 0, translationRecords: 0, paymentProviders: [] } },
  auditLogs: [],
  feedback: [],
};

type IconName = "grid" | "users" | "message" | "wallet" | "settings" | "bell" | "search" | "arrow" | "trend" | "download" | "logout" | "refresh" | "globe" | "mic" | "close" | "chat" | "check" | "mail";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    message: <><path d="M21 11.5a8.38 8.38 0 0 1-9 8.5 9.7 9.7 0 0 1-4-.8L3 21l1.8-4.1A8.3 8.3 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></>,
    wallet: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5v-9Z" /><path d="M3 8h16M16 14h.01" /></>,
    settings: <><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" /><path d="m19.4 15 .1.1-1.4 2.4-.2-.1a2 2 0 0 0-2.3.2l-.2.2a2 2 0 0 0-.5 2.1v.2h-2.8v-.2a2 2 0 0 0-1.5-2.3l-.2-.1a2 2 0 0 0-2.1.5l-.1.1-1.4-2.4.2-.1a2 2 0 0 0 .8-2.1v-.2a2 2 0 0 0-1.6-1.6H6V9h.2a2 2 0 0 0 1.6-1.5v-.2A2 2 0 0 0 7 5.2l-.2-.1L8.2 2.7l.1.1a2 2 0 0 0 2.1.5l.2-.1a2 2 0 0 0 1.5-2.3V.7h2.8v.2a2 2 0 0 0 .5 2.3l.2.1a2 2 0 0 0 2.3-.2l.2-.1 1.4 2.4-.1.1a2 2 0 0 0-.8 2.1v.2a2 2 0 0 0 1.6 1.6h.2v2.8h-.2a2 2 0 0 0-1.6 1.6v.2a2 2 0 0 0 .8 2.1Z" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    trend: <><path d="m3 17 6-6 4 4 8-9" /><path d="M15 6h6v6" /></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-5" /></>,
    refresh: <><path d="M20 11a8 8 0 1 0 1 5" /><path d="M20 4v7h-7" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    chat: <><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" /><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" /></>,
    check: <path d="m5 12 5 5L20 7" />,
    mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { notation: value > 9999 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value);
}

function formatMoney(value: number, currency = "NGN") {
  const safeCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "NGN";
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: safeCurrency, maximumFractionDigits: safeCurrency === "NGN" ? 0 : 2 }).format(value);
}

function formatCurrencyTotals(totals: CurrencyTotal[]) {
  return totals.length ? totals.map((total) => formatMoney(total.amount, total.currency)).join(" · ") : "—";
}

function formatDate(value: string | null) {
  return value ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "—";
}

function formatDateTime(value: string | null) {
  return value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "long" }).format(new Date(value)) : "Not captured";
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (value: string | number) => `"${String(value).replaceAll("\"", "\"\"")}"`;
  const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function LineChart({ data, dataKey, color = "#287dff", height = 210 }: { data: TrendPoint[]; dataKey: "activeUsers" | "messages"; color?: string; height?: number }) {
  const values = data.map((point) => point[dataKey]);
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => `${(index / Math.max(values.length - 1, 1)) * 100},${100 - (value / max) * 82 - 9}`).join(" ");
  return <div className="admin-chart-wrap"><svg className="admin-line-chart" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height }} role="img" aria-label={`${dataKey} trend`}><line x1="0" y1="9" x2="100" y2="9" /><line x1="0" y1="50" x2="100" y2="50" /><line x1="0" y1="91" x2="100" y2="91" /><polyline points={points} fill="none" stroke={color} strokeWidth="1.7" vectorEffect="non-scaling-stroke" /></svg><div className="chart-labels"><span>{data[0]?.label ?? "—"}</span><span>{data[Math.floor(data.length / 2)]?.label ?? "—"}</span><span>{data[data.length - 1]?.label ?? "—"}</span></div></div>;
}

function StatCard({ label, value, change, icon, tone = "blue" }: { label: string; value: string; change?: string; icon: IconName; tone?: string }) {
  return <div className={`admin-stat-card ${tone}`}><div className="stat-card-top"><span>{label}</span><span className="stat-icon"><Icon name={icon} size={17} /></span></div><strong>{value}</strong>{change && <small><Icon name="trend" size={12} /> {change}</small>}</div>;
}

function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function AdminDashboard({ firebaseApiKey }: { firebaseApiKey: string }) {
  const [section, setSection] = useState<Section>("overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [dataError, setDataError] = useState("");
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchSelectedUserId, setSearchSelectedUserId] = useState<string | null>(null);
  const [feedbackSelectedTicketId, setFeedbackSelectedTicketId] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const loadAnalytics = async (idToken: string, forceRefresh = false) => {
    setLoadingData(true);
    setDataError("");
    try {
      const url = forceRefresh ? "/api/admin/analytics?refresh=1" : "/api/admin/analytics";
      const response = await fetch(url, { headers: { Authorization: `Bearer ${idToken}` }, cache: "no-store" });
      const payload = await response.json() as DashboardData & { ok: boolean; error?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not load analytics.");
      setData({ ...payload, adminRole: payload.adminRole ?? "owner", metrics: { ...emptyData.metrics, ...payload.metrics }, users: payload.users ?? payload.recentUsers ?? [], waitlist: payload.waitlist ?? [], paymentTransactions: payload.paymentTransactions ?? [], insights: payload.insights ?? emptyData.insights, auditLogs: payload.auditLogs ?? [], feedback: payload.feedback ?? [] });
      setAdminEmail(payload.adminEmail);
      sessionStorage.setItem("gabvia_admin_token", idToken);
    } catch (loadError) {
      setDataError(loadError instanceof Error ? loadError.message : "Could not load analytics.");
      if (String(loadError).toLowerCase().includes("session") || String(loadError).toLowerCase().includes("allowlist")) setToken("");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    const savedToken = sessionStorage.getItem("gabvia_admin_token");
    if (!savedToken) return;
    const timer = window.setTimeout(() => {
      setToken(savedToken);
      void loadAnalytics(savedToken);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (!firebaseApiKey) throw new Error("Firebase API configuration is missing from the web environment.");
      const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseApiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
      const payload = await response.json() as { idToken?: string; email?: string; error?: { message?: string } };
      if (!response.ok || !payload.idToken) throw new Error(payload.error?.message?.replaceAll("_", " ").toLowerCase() ?? "Could not sign in.");
      setToken(payload.idToken);
      setAdminEmail(payload.email ?? email);
      setPassword("");
      await loadAnalytics(payload.idToken);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem("gabvia_admin_token");
    setToken("");
    setAdminEmail("");
    setData(emptyData);
  };

  const handleAccountAction = async (userId: string, action: "suspend" | "restore" | "delete", confirmation?: string) => {
    setLoadingData(true);
    setDataError("");
    try {
      const response = await fetch("/api/admin/user-actions", { method: action === "delete" ? "DELETE" : "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ userId, action, confirmation }) });
      const payload = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not update the account.");
      await loadAnalytics(token, true);
    } catch (actionError) {
      setDataError(actionError instanceof Error ? actionError.message : "Could not update the account.");
    } finally {
      setLoadingData(false);
    }
  };

  const handleBulkAccountAction = async (userIds: string[], action: "suspend" | "restore" | "delete", confirmation?: string) => {
    setLoadingData(true);
    setDataError("");
    try {
      const method = action === "delete" ? "DELETE" : "PATCH";
      const response = await fetch("/api/admin/user-actions", { method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ userIds, action, confirmation }) });
      const payload = await response.json() as { ok?: boolean; requested?: number; succeeded?: number; failed?: number; error?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not process the selected accounts.");
      await loadAnalytics(token, true);
      return payload;
    } catch (actionError) {
      setDataError(actionError instanceof Error ? actionError.message : "Could not process the selected accounts.");
      throw actionError;
    } finally {
      setLoadingData(false);
    }
  };

  const handleAddPoints = async (userId: string, points: number, reason?: string) => {
    setDataError("");
    try {
      const response = await fetch("/api/admin/user-actions", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add_points", userId, points, reason }),
      });
      const payload = await response.json() as { ok?: boolean; error?: string; newPoints?: number };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not add points to this user.");
      const updatedBalance = payload.newPoints;
      setData((current) => {
        const updateList = (list: UserSummary[]) =>
          list.map((u) => (u.id === userId ? { ...u, points: updatedBalance ?? (u.points + points) } : u));
        return {
          ...current,
          users: updateList(current.users),
          recentUsers: updateList(current.recentUsers),
          metrics: {
            ...current.metrics,
            totalGabPoints: current.metrics.totalGabPoints + points,
          },
        };
      });
      return payload;
    } catch (actionError) {
      const msg = actionError instanceof Error ? actionError.message : "Could not add points to this user.";
      setDataError(msg);
      throw actionError;
    }
  };

  const handleFeedbackAction = async (ticketId: string, action: "status" | "delete", newStatus?: string) => {
    setDataError("");
    try {
      if (action === "status" && newStatus) {
        const response = await fetch("/api/admin/feedback", {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ ticketId, status: newStatus }),
        });
        const payload = (await response.json()) as { ok?: boolean; error?: string };
        if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not update feedback status.");
        setData((current) => {
          const nextFeedback = (current.feedback ?? []).map((f) =>
            f.ticketId === ticketId || f.id === ticketId ? { ...f, status: newStatus } : f
          );
          return {
            ...current,
            feedback: nextFeedback,
            metrics: {
              ...current.metrics,
              totalFeedback: nextFeedback.length,
              newFeedbackCount: nextFeedback.filter((f) => f.status === "new" || !f.status).length,
              inProgressFeedbackCount: nextFeedback.filter((f) => f.status === "in_progress").length,
              resolvedFeedbackCount: nextFeedback.filter((f) => f.status === "resolved").length,
            },
          };
        });
      } else if (action === "delete") {
        const response = await fetch("/api/admin/feedback", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ ticketId }),
        });
        const payload = (await response.json()) as { ok?: boolean; error?: string };
        if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not delete feedback.");
        setData((current) => {
          const nextFeedback = (current.feedback ?? []).filter((f) => f.ticketId !== ticketId && f.id !== ticketId);
          return {
            ...current,
            feedback: nextFeedback,
            metrics: {
              ...current.metrics,
              totalFeedback: nextFeedback.length,
              newFeedbackCount: nextFeedback.filter((f) => f.status === "new" || !f.status).length,
              inProgressFeedbackCount: nextFeedback.filter((f) => f.status === "in_progress").length,
              resolvedFeedbackCount: nextFeedback.filter((f) => f.status === "resolved").length,
            },
          };
        });
      }
    } catch (feedbackError) {
      const msg = feedbackError instanceof Error ? feedbackError.message : "Could not update feedback.";
      setDataError(msg);
      throw feedbackError;
    }
  };

  if (!token) return <LoginScreen apiKeyConfigured={Boolean(firebaseApiKey)} email={email} password={password} error={error || dataError} loading={loading} setEmail={setEmail} setPassword={setPassword} onSubmit={handleLogin} />;

  const activeTrend = period === "daily" ? data.trends.daily : data.trends.monthly;
  const maxLanguageUsers = Math.max(...data.breakdowns.languages.map((item) => item.users), 1);
  const availableCurrencies = Array.from(new Set([
    ...data.paymentTransactions.map((transaction) => transaction.currency.toUpperCase()),
    ...data.metrics.grossRevenueByCurrency.map((total) => total.currency),
    ...data.metrics.settledRevenueByCurrency.map((total) => total.currency),
  ].filter((currency) => /^[A-Z]{3}$/.test(currency)))).sort();
  const chartCurrency = selectedCurrency || availableCurrencies[0] || "NGN";
  const maxRevenue = Math.max(...data.trends.revenue.map((item) => item.byCurrency.find((total) => total.currency === chartCurrency)?.amount ?? 0), 1);
  const greeting = getGreeting();

  const adminFirstName = adminEmail ? adminEmail.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Admin";
  const navItems: [Section, string, IconName][] = [
    ["overview", "Overview", "grid"],
    ["users", "Users", "users"],
    ["messaging", "Messaging", "message"],
    ["revenue", "Revenue", "wallet"],
    ["feedback", "Feedback", "chat"],
    ["languages", "Languages", "globe"],
    ["insights", "Insights", "trend"],
  ];

  const sectionMeta: Record<Section, { title: string; accent: string; sub: string }> = {
    overview: { title: "Welcome Back,", accent: adminFirstName, sub: "Here's a clean pulse of Gabvia across mobile & web today." },
    users: { title: "User", accent: "Directory", sub: "Manage accounts, GAB points, referrals, and growth cohorts." },
    messaging: { title: "Messaging &", accent: "Broadcasts", sub: "Track conversation volume, translations, and community emails." },
    revenue: { title: "Revenue &", accent: "Monetization", sub: "Monitor store and web payments separated by currency." },
    feedback: { title: "Community", accent: "Feedback", sub: "Review user queries, feature ideas, and support tickets." },
    languages: { title: "Languages", accent: "Catalog", sub: "Verify, add, and sync languages live to Gabvia Web & Mobile." },
    insights: { title: "Product", accent: "Insights", sub: "Retention cohorts, activation funnel, system health, and audit logs." },
  };
  const currentMeta = sectionMeta[section];

  return (
    <div className="qx-admin">
      <div className="qx-shell">
        {/* Top Floating Pill Bar */}
        <header className="qx-topbar">
          <div className="qx-brand">
            <span className="qx-brand-mark">
              <Image src="/logo.png" alt="Gabvia" width={26} height={26} />
            </span>
            <span className="qx-brand-name">gabvia</span>
            <span className="qx-brand-badge">Admin</span>
          </div>

          <nav className="qx-topnav" aria-label="Primary admin sections">
            {navItems.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`qx-topnav-btn ${section === key ? "active" : ""}`}
                onClick={() => setSection(key)}
              >
                <span>{label}</span>
                {key === "feedback" && data.metrics.newFeedbackCount > 0 && (
                  <span className="qx-topnav-badge alert">{formatNumber(data.metrics.newFeedbackCount)}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="qx-topbar-right">
            <button
              type="button"
              className="qx-circle-btn"
              onClick={() => { setSearchOpen(true); setNotificationsOpen(false); }}
              aria-label="Search users and tickets"
              title="Search"
            >
              <Icon name="search" size={16} />
            </button>
            <button
              type="button"
              className="qx-circle-btn"
              onClick={() => { setNotificationsOpen(true); setSearchOpen(false); }}
              aria-label="Notifications"
              title="Notifications"
            >
              <Icon name="bell" size={16} />
              {(data.warnings.length > 0 || data.metrics.newFeedbackCount > 0) && <span className="qx-dot" />}
            </button>
            <div className="qx-avatar-pill">
              <span className="qx-avatar-circle">{(adminEmail || "A").slice(0, 1).toUpperCase()}</span>
              <span className="qx-avatar-meta">
                <strong>{adminFirstName}</strong>
                <small>{data.adminRole} role</small>
              </span>
            </div>
          </div>
        </header>

        {/* Body: Slim Floating Left Icon Rail + Main Content */}
        <div className="qx-body">
          <aside className="qx-rail" aria-label="Quick navigation">
            <div className="qx-rail-pod">
              {(["overview", "users", "revenue", "messaging"] as Section[]).map((key) => {
                const item = navItems.find(([k]) => k === key)!;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`qx-rail-btn ${section === key ? "active" : ""}`}
                    onClick={() => setSection(key)}
                    title={item[1]}
                    aria-label={item[1]}
                  >
                    <Icon name={item[2]} size={18} />
                  </button>
                );
              })}
            </div>

            <div className="qx-rail-pod">
              {(["languages", "feedback", "insights"] as Section[]).map((key) => {
                const item = navItems.find(([k]) => k === key)!;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`qx-rail-btn ${section === key ? "active" : ""}`}
                    onClick={() => setSection(key)}
                    title={item[1]}
                    aria-label={item[1]}
                  >
                    <Icon name={item[2]} size={18} />
                  </button>
                );
              })}
            </div>

            <div className="qx-rail-pod">
              <button
                type="button"
                className="qx-rail-btn"
                onClick={() => { setNotificationsOpen(true); setSearchOpen(false); }}
                title="System alerts"
                aria-label="System alerts"
              >
                <Icon name="settings" size={18} />
              </button>
              <button
                type="button"
                className="qx-rail-btn"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
              >
                <Icon name="logout" size={18} />
              </button>
            </div>
          </aside>

          <main className="qx-main">
            {/* Hero Welcome Row */}
            <div className="qx-hero-row">
              <div>
                <h1 className="qx-welcome">
                  {currentMeta.title} <span>{currentMeta.accent}</span>
                </h1>
                <p className="qx-hero-sub">{currentMeta.sub}</p>
              </div>
              <div className="qx-hero-actions">
                <button
                  type="button"
                  className="qx-pill-btn"
                  onClick={() => void loadAnalytics(token, true)}
                  disabled={loadingData}
                >
                  <Icon name="refresh" size={14} />
                  <span>{loadingData ? "Refreshing…" : "Refresh Data"}</span>
                </button>
                {section !== "languages" && (
                  <button
                    type="button"
                    className="qx-pill-btn primary"
                    onClick={() => setSection("languages")}
                  >
                    <Icon name="globe" size={14} />
                    <span>+ Add Language</span>
                  </button>
                )}
              </div>
            </div>

            {dataError && (
              <div className="qx-alert error">
                <span>{dataError}</span>
                <button type="button" onClick={() => { setDataError(""); void loadAnalytics(token); }}>Retry</button>
              </div>
            )}
            {data.warnings.length > 0 && (
              <div className="qx-alert warning">
                <span>Some payment providers could not be reached — product analytics are live. ({data.warnings.join(" · ")})</span>
              </div>
            )}

            {section === "overview" && (
              <Overview
                data={data}
                activeTrend={activeTrend}
                period={period}
                setPeriod={setPeriod}
                maxLanguageUsers={maxLanguageUsers}
                setSection={setSection}
                onSelectFeedbackTicket={(ticketId) => { setFeedbackSelectedTicketId(ticketId); setSection("feedback"); }}
                onSelectUser={(userId) => { setSearchSelectedUserId(userId); setSection("users"); }}
              />
            )}
            {section === "users" && (
              <UsersSection
                key={searchSelectedUserId ?? "users"}
                data={data}
                activeTrend={activeTrend}
                period={period}
                setPeriod={setPeriod}
                onAccountAction={handleAccountAction}
                onBulkAccountAction={handleBulkAccountAction}
                onAddPoints={handleAddPoints}
                initialSelectedUserId={searchSelectedUserId}
              />
            )}
            {section === "messaging" && <MessagingSection data={data} activeTrend={activeTrend} period={period} setPeriod={setPeriod} token={token} />}
            {section === "revenue" && <RevenueSection data={data} maxRevenue={maxRevenue} chartCurrency={chartCurrency} availableCurrencies={availableCurrencies} selectedCurrency={chartCurrency} onCurrencyChange={setSelectedCurrency} />}
            {section === "feedback" && <FeedbackSection key={feedbackSelectedTicketId ?? "feedback"} data={data} onFeedbackAction={handleFeedbackAction} initialSelectedTicketId={feedbackSelectedTicketId} onOpenUserProfile={(userId) => { setSearchSelectedUserId(userId); setSection("users"); }} />}
            {section === "languages" && <LanguagesManager token={token} languageBreakdown={data.breakdowns.languages} />}
            {section === "insights" && <InsightsSection data={data} />}

            {searchOpen && (
              <AdminSearchModal
                users={data.users ?? []}
                feedback={data.feedback ?? []}
                onClose={() => setSearchOpen(false)}
                onOpenUsers={(userId) => { setSearchSelectedUserId(userId ?? null); setSection("users"); setSearchOpen(false); }}
                onOpenFeedback={(ticketId) => { setFeedbackSelectedTicketId(ticketId ?? null); setSection("feedback"); setSearchOpen(false); }}
              />
            )}
            {notificationsOpen && <AdminNotificationsModal data={data} onClose={() => setNotificationsOpen(false)} />}
          </main>
        </div>
      </div>
    </div>
  );
}

function LoginScreen({ apiKeyConfigured, email, password, error, loading, setEmail, setPassword, onSubmit }: { apiKeyConfigured: boolean; email: string; password: string; error: string; loading: boolean; setEmail: (value: string) => void; setPassword: (value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <main className="qx-login">
      <div className="qx-login-card">
        <div className="qx-brand">
          <span className="qx-brand-mark">
            <Image src="/logo.png" alt="Gabvia" width={26} height={26} />
          </span>
          <span className="qx-brand-name">gabvia</span>
          <span className="qx-brand-badge">Admin</span>
        </div>
        <h1>Welcome back.</h1>
        <p>Sign in to your Gabvia analytics &amp; operations workspace.</p>
        <form onSubmit={onSubmit}>
          <label>
            Email address
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@gabvia.app" required autoComplete="email" />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" required autoComplete="current-password" />
          </label>
          {error && <div className="qx-login-error">{error}</div>}
          {!apiKeyConfigured && <div className="qx-login-error">Firebase API configuration is missing from `gabviaweb/.env`.</div>}
          <button className="qx-login-btn" type="submit" disabled={loading || !apiKeyConfigured}>
            {loading ? "Signing in…" : "Sign in to workspace"}
            <Icon name="arrow" size={16} />
          </button>
        </form>
        <small style={{ fontSize: "12px", color: "#8a94a6", textAlign: "center" }}>
          Restricted to approved Gabvia admin accounts.
        </small>
      </div>
    </main>
  );
}

function AdminSearchModal({ users, feedback = [], onClose, onOpenUsers, onOpenFeedback }: { users: UserSummary[]; feedback?: FeedbackItem[]; onClose: () => void; onOpenUsers: (userId?: string) => void; onOpenFeedback?: (ticketId?: string) => void }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const userResults = users.filter((user) => `${user.name} ${user.username} ${user.language} ${user.id}`.toLowerCase().includes(normalizedQuery)).slice(0, 6);
  const feedbackResults = feedback.filter((item) => `${item.ticketId} ${item.subject} ${item.name} ${item.email} ${item.message} ${item.category}`.toLowerCase().includes(normalizedQuery)).slice(0, 4);
  const hasResults = userResults.length > 0 || feedbackResults.length > 0;
  return <div className="admin-utility-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-utility-modal" role="dialog" aria-modal="true" aria-labelledby="admin-search-title"><button className="admin-modal-close" onClick={onClose} aria-label="Close search"><Icon name="close" size={17} /></button><span className="utility-kicker">Workspace search</span><h2 id="admin-search-title">Find a user or ticket</h2><div className="utility-search-input"><Icon name="search" size={16} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, username, feedback ticket, or subject" /></div><div className="utility-results">{!hasResults ? <EmptyState text={normalizedQuery ? "No matching users or feedback queries found." : "Start typing to search users and feedback."} /> : <>{userResults.length > 0 && <><div className="notification-group-title" style={{ padding: "6px 8px 2px", fontSize: "10px", color: "#94a3b8" }}>Users ({userResults.length})</div>{userResults.map((user) => <button className="utility-user-result" key={user.id} onClick={() => onOpenUsers(user.id)}><span className="table-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>@{user.username} · {user.language}</small></span><Icon name="arrow" size={14} /></button>)}</>}{feedbackResults.length > 0 && <><div className="notification-group-title" style={{ padding: "8px 8px 2px", fontSize: "10px", color: "#94a3b8" }}>Feedback & Queries ({feedbackResults.length})</div>{feedbackResults.map((item) => <button className="utility-user-result" key={item.id || item.ticketId} onClick={() => onOpenFeedback?.(item.ticketId || item.id)}><span className="table-avatar feedback-avatar new">F</span><span><strong>{item.subject}</strong><small><code>{item.ticketId}</code> · {item.name || "User"} · {item.category}</small></span><Icon name="arrow" size={14} /></button>)}</>}</>}</div><div style={{ display: "flex", gap: "10px" }}><button className="utility-secondary-action" onClick={() => onOpenUsers()}>Open full directory <Icon name="arrow" size={14} /></button>{onOpenFeedback && <button className="utility-secondary-action" onClick={() => onOpenFeedback()}>Open feedback desk <Icon name="arrow" size={14} /></button>}</div></section></div>;
}

function AdminNotificationsModal({ data, onClose }: { data: DashboardData; onClose: () => void }) {
  const systemStatus = data.insights?.system?.status ?? "unknown";
  const auditLogs = data.auditLogs ?? [];
  return <div className="admin-utility-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-utility-modal notification-modal" role="dialog" aria-modal="true" aria-labelledby="admin-notifications-title"><button className="admin-modal-close" onClick={onClose} aria-label="Close notifications"><Icon name="close" size={17} /></button><span className="utility-kicker">Workspace activity</span><h2 id="admin-notifications-title">Notifications</h2><div className={`notification-health ${systemStatus}`}><span className="notification-health-dot" /><span><strong>System health: {systemStatus}</strong><small>{data.lastUpdated ? `Last checked ${formatDate(data.lastUpdated)}` : "Waiting for the first data refresh"}</small></span></div>{data.warnings.length > 0 ? <div className="notification-group"><span className="notification-group-title">Needs attention</span>{data.warnings.map((warning) => <div className="notification-item warning-item" key={warning}><span>!</span><p>{warning}</p></div>)}</div> : <div className="notification-item success-item"><span>✓</span><p>No active system warnings.</p></div>}<div className="notification-group"><span className="notification-group-title">Recent admin actions</span>{auditLogs.length === 0 ? <EmptyState text="No recent account actions." /> : auditLogs.slice(0, 5).map((entry) => <div className="notification-item" key={entry.id}><span>•</span><p><b>{entry.action}</b> account action by {entry.adminEmail}<small>{formatDate(entry.createdAt)}</small></p></div>)}</div></section></div>;
}

function SparkAreaChart({ values }: { values: number[] }) {
  const pts = values.length >= 2 ? values : [0, 1, 0, 2, 1, 3];
  const max = Math.max(...pts, 1);
  const w = 260;
  const h = 76;
  const step = w / Math.max(pts.length - 1, 1);
  const coords = pts.map((v, i) => [i * step, h - 8 - (v / max) * (h - 18)] as const);
  const line = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "78px", display: "block" }} aria-hidden="true">
      <defs>
        <linearGradient id="qx-spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#247bff" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#247bff" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#qx-spark-fill)" />
      <path d={line} fill="none" stroke="#247bff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Overview({
  data,
  activeTrend,
  period,
  setPeriod,
  maxLanguageUsers,
  setSection,
  onSelectFeedbackTicket,
  onSelectUser,
}: {
  data: DashboardData;
  activeTrend: TrendPoint[];
  period: "daily" | "monthly";
  setPeriod: (period: "daily" | "monthly") => void;
  maxLanguageUsers: number;
  setSection: (section: Section) => void;
  onSelectFeedbackTicket?: (ticketId: string) => void;
  onSelectUser?: (userId: string) => void;
}) {
  // Sample 6 evenly spaced bars for the signature striped pill bar chart
  const sampledBars = (() => {
    const src = activeTrend.length > 0 ? activeTrend : [];
    if (src.length <= 6) return src;
    const out: TrendPoint[] = [];
    const chunk = Math.ceil(src.length / 6);
    for (let i = 0; i < src.length; i += chunk) {
      const slice = src.slice(i, i + chunk);
      const sumActive = slice.reduce((s, p) => s + p.activeUsers, 0);
      const sumMessages = slice.reduce((s, p) => s + p.messages, 0);
      out.push({
        label: slice[slice.length - 1]?.label || slice[0]?.label || "",
        activeUsers: Math.round(sumActive / slice.length),
        messages: sumMessages,
      });
    }
    return out.slice(-6);
  })();

  const peakBarValue = Math.max(...sampledBars.map((b) => b.activeUsers), 1);
  const peakIndex = sampledBars.reduce(
    (best, item, idx) => (item.activeUsers >= (sampledBars[best]?.activeUsers ?? -1) ? idx : best),
    0
  );

  const revenueSpark = data.trends.revenue.slice(-8).map((m) => m.gross);
  const recentFeedback = data.feedback ?? [];
  const topLanguages = data.breakdowns.languages.slice(0, 5);

  return (
    <>
      {/* Top 3-Column Bento Row */}
      <div className="qx-bento-top">
        {/* Left Column: Hero Emerald Card + Compact Monthly Messages KPI */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <section className="qx-card" style={{ gap: "14px" }}>
            <div className="qx-card-header">
              <div>
                <h2>Platform Reach</h2>
                <p>Registered accounts &amp; active pulse</p>
              </div>
              <button type="button" className="qx-expand-btn" onClick={() => setSection("users")} title="Open users" aria-label="Open users">
                <Icon name="arrow" size={14} />
              </button>
            </div>

            <div className="qx-emerald-card">
              <div className="qx-emerald-top">
                <span>Gabvia Community</span>
                <span>{data.metrics.activeRate}% Active</span>
              </div>
              <div>
                <div className="qx-emerald-value">{formatNumber(data.metrics.totalUsers)}</div>
                <div style={{ fontSize: "12px", opacity: 0.88 }}>
                  {formatNumber(data.metrics.dau)} daily · {formatNumber(data.metrics.mau)} monthly active
                </div>
              </div>
              <div className="qx-emerald-foot">
                <span>{formatNumber(data.metrics.referredUsers)} referred</span>
                <span>{formatNumber(data.metrics.pwaInstalls)} PWA installs</span>
              </div>
            </div>
          </section>

          <div className="qx-mini-kpi">
            <div>
              <span>Messages this month</span>
              <strong>{formatNumber(data.metrics.messagesThisMonth)}</strong>
            </div>
            <span className="qx-delta-pill">{formatNumber(data.metrics.totalTranslations)} translated</span>
          </div>
        </div>

        {/* Center Column: Engagement Rate Striped Pill Bar Chart */}
        <section className="qx-card" style={{ justifyContent: "space-between" }}>
          <div className="qx-card-header">
            <div className="qx-card-title-group">
              <span className="qx-icon-badge">
                <Icon name="trend" size={17} />
              </span>
              <div>
                <h2>Engagement Rate</h2>
                <p>Active users across recent periods</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div className="qx-pill-switch">
                <button type="button" className={period === "daily" ? "selected" : ""} onClick={() => setPeriod("daily")}>
                  30 days
                </button>
                <button type="button" className={period === "monthly" ? "selected" : ""} onClick={() => setPeriod("monthly")}>
                  12 mos
                </button>
              </div>
              <button type="button" className="qx-expand-btn" onClick={() => setSection("messaging")} title="Open messaging" aria-label="Open messaging">
                <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>

          {sampledBars.length === 0 ? (
            <EmptyState text="Activity data will appear as users engage." />
          ) : (
            <div className="qx-pill-bars">
              {sampledBars.map((bar, index) => {
                const isPeak = index === peakIndex && bar.activeUsers > 0;
                const heightPct = Math.max(14, Math.round((bar.activeUsers / peakBarValue) * 100));
                return (
                  <div className="qx-pill-bar-col" key={`${bar.label}-${index}`}>
                    <div className="qx-pill-bar-track">
                      <div
                        className={`qx-pill-bar ${isPeak ? "peak" : ""}`}
                        style={{ height: `${heightPct}%` }}
                        title={`${bar.label}: ${bar.activeUsers.toLocaleString()} active users`}
                      >
                        {isPeak && <span className="qx-pill-callout">{formatNumber(bar.activeUsers)}</span>}
                      </div>
                    </div>
                    <span className="qx-pill-bar-label">{bar.label.slice(0, 6)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Revenue Balance + Sparkline + Dual Pill Actions */}
        <section className="qx-card" style={{ justifyContent: "space-between" }}>
          <div className="qx-card-header">
            <div>
              <h2>Revenue Pulse</h2>
              <p>Verified store &amp; web payments</p>
            </div>
            <button type="button" className="qx-expand-btn" onClick={() => setSection("revenue")} title="Open revenue" aria-label="Open revenue">
              <Icon name="arrow" size={14} />
            </button>
          </div>

          <div className="qx-balance-center">
            <small>Gross Revenue ({formatNumber(data.metrics.paidTransactions)} paid)</small>
            <strong>{formatMoney(data.metrics.grossRevenue)}</strong>
          </div>

          <SparkAreaChart values={revenueSpark} />

          <div className="qx-dual-pills">
            <button type="button" className="qx-pill-btn primary" onClick={() => setSection("revenue")}>
              <span>Revenue</span>
              <Icon name="arrow" size={13} />
            </button>
            <button type="button" className="qx-pill-btn soft" onClick={() => setSection("insights")}>
              <span>Insights</span>
            </button>
          </div>
        </section>
      </div>

      {/* Bottom 2-Column Bento Row */}
      <div className="qx-bento-bottom">
        {/* Left Wide Card: Recent Members (Clean Borderless Table) */}
        <section className="qx-card">
          <div className="qx-card-header">
            <div>
              <h2>New Arrivals</h2>
              <p>Latest people who joined Gabvia</p>
            </div>
            <button type="button" className="qx-expand-btn" onClick={() => setSection("users")} title="View all users" aria-label="View all users">
              <Icon name="arrow" size={14} />
            </button>
          </div>

          {data.recentUsers.length === 0 ? (
            <EmptyState text="No users found yet." />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="qx-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Language</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>GAB Points</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentUsers.slice(0, 6).map((u) => (
                    <tr
                      key={u.id}
                      onClick={() => onSelectUser?.(u.id)}
                      style={{ cursor: onSelectUser ? "pointer" : "default" }}
                    >
                      <td>
                        <div className="table-user">
                          <span className={`table-avatar ${u.status === "suspended" ? "suspended" : ""}`}>
                            {u.name.slice(0, 1).toUpperCase()}
                          </span>
                          <span>
                            <strong>{u.name}</strong>
                            <small>@{u.username}</small>
                          </span>
                        </div>
                      </td>
                      <td style={{ color: "#4b5563" }}>{u.language || "English"}</td>
                      <td style={{ color: "#8a94a6", whiteSpace: "nowrap" }}>{formatDate(u.createdAt)}</td>
                      <td>
                        <span className={`qx-status-dot ${u.status === "suspended" ? "danger" : ""}`}>
                          {u.status === "suspended" ? "Suspended" : "Active"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                        {formatNumber(u.points)} GAB
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right Column: Top Languages + Community / Feedback Stack */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <section className="qx-card">
            <div className="qx-card-header">
              <div className="qx-card-title-group">
                <span className="qx-icon-badge emerald">
                  <Icon name="globe" size={16} />
                </span>
                <div>
                  <h2>Top Languages</h2>
                  <p>Most spoken across users</p>
                </div>
              </div>
              <button type="button" className="qx-expand-btn" onClick={() => setSection("languages")} title="Manage languages" aria-label="Manage languages">
                <Icon name="arrow" size={14} />
              </button>
            </div>
            <div className="language-list">
              {topLanguages.map((language) => (
                <div className="language-row" key={language.name}>
                  <div className="language-label">
                    <span style={{ fontWeight: 500 }}>{language.name}</span>
                    <b>{formatNumber(language.users)}</b>
                  </div>
                  <div className="language-bar">
                    <i style={{ width: `${(language.users / maxLanguageUsers) * 100}%` }} />
                  </div>
                </div>
              ))}
              {topLanguages.length === 0 && <EmptyState text="No language data yet." />}
            </div>
          </section>

          <section className="qx-card">
            <div className="qx-card-header">
              <div>
                <h2>Community Inbox</h2>
                <p>Feedback &amp; waitlist activity</p>
              </div>
              <button type="button" className="qx-expand-btn" onClick={() => setSection("feedback")} title="Open feedback" aria-label="Open feedback">
                <Icon name="arrow" size={14} />
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
              <strong style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.03em" }}>
                {formatNumber(data.metrics.totalFeedback || recentFeedback.length)}
              </strong>
              <span className="qx-delta-pill soft">
                {formatNumber(data.metrics.newFeedbackCount)} new · {formatNumber(data.metrics.waitlistCount)} waitlist
              </span>
            </div>

            {recentFeedback.length > 0 && (
              <div className="qx-avatar-stack">
                {recentFeedback.slice(0, 4).map((item) => (
                  <span
                    key={item.id || item.ticketId}
                    title={`${item.name || "User"}: ${item.subject}`}
                    onClick={() => onSelectFeedbackTicket?.(item.ticketId || item.id)}
                    style={{ cursor: "pointer" }}
                  >
                    {(item.name || item.email || "U").slice(0, 1).toUpperCase()}
                  </span>
                ))}
                {recentFeedback.length > 4 && (
                  <span className="more" onClick={() => setSection("feedback")} style={{ cursor: "pointer" }}>
                    +{recentFeedback.length - 4}
                  </span>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      <RecentFeedbackPanel
        entries={recentFeedback.slice(0, 4)}
        onViewAll={() => setSection("feedback")}
        onSelectTicket={(ticketId) => {
          onSelectFeedbackTicket?.(ticketId);
        }}
      />
      <WaitlistPanel entries={data.waitlist} />
    </>
  );
}

function RecentFeedbackPanel({ entries, onViewAll, onSelectTicket }: { entries: FeedbackItem[]; onViewAll: () => void; onSelectTicket: (ticketId: string) => void }) {
  return (
    <section className="admin-panel full-panel feedback-overview-panel">
      <PanelHeading
        eyebrow="Community voice"
        title="Recent feedback & inquiries"
        action={
          <button className="panel-link" onClick={onViewAll}>
            View all ({entries.length}) <Icon name="arrow" size={13} />
          </button>
        }
      />
      {entries.length === 0 ? (
        <EmptyState text="No user feedback or support queries submitted yet." />
      ) : (
        <div className="feedback-overview-list">
          {entries.map((item) => {
            const status = (item.status || "new").toLowerCase();
            return (
              <div
                className="feedback-overview-row"
                key={item.id || item.ticketId}
                onClick={() => onSelectTicket(item.ticketId || item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectTicket(item.ticketId || item.id);
                  }
                }}
              >
                <div className="feedback-overview-left">
                  <span className={`table-avatar feedback-avatar ${status}`}>
                    {(item.name || item.email || "F").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="feedback-overview-texts">
                    <strong>{item.subject}</strong>
                    <small>
                      {item.name || "Anonymous"} · <code>{item.ticketId}</code> · {item.message.slice(0, 80)}{item.message.length > 80 ? "…" : ""}
                    </small>
                  </div>
                </div>
                <div className="feedback-overview-right">
                  <span className="feedback-category-badge">{item.category || "General"}</span>
                  <span className={`feedback-status-pill ${status}`}>
                    <i className="status-dot" />
                    {status === "in_progress" ? "In progress" : status === "resolved" ? "Resolved" : "New"}
                  </span>
                  <time className="feedback-date-cell">{formatDate(item.createdAt)}</time>
                  <Icon name="arrow" size={13} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function UsersSection({ data, activeTrend, period, setPeriod, onAccountAction, onBulkAccountAction, onAddPoints, initialSelectedUserId }: { data: DashboardData; activeTrend: TrendPoint[]; period: "daily" | "monthly"; setPeriod: (period: "daily" | "monthly") => void; onAccountAction: (userId: string, action: "suspend" | "restore" | "delete", confirmation?: string) => Promise<void>; onBulkAccountAction: (userIds: string[], action: "suspend" | "restore" | "delete", confirmation?: string) => Promise<{ requested?: number; succeeded?: number; failed?: number }>; onAddPoints: (userId: string, points: number, reason?: string) => Promise<unknown>; initialSelectedUserId?: string | null }) {
  const allUsers = data.users ?? data.recentUsers ?? [];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(initialSelectedUserId ?? null);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<"suspend" | "restore" | "delete" | null>(null);
  const [bulkConfirmation, setBulkConfirmation] = useState("");
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [bulkFeedback, setBulkFeedback] = useState<{ type: "success" | "error" | "warning"; text: string } | null>(null);
  const filteredUsers = allUsers.filter((user) => `${user.name} ${user.username} ${user.language}`.toLowerCase().includes(search.toLowerCase()) && (statusFilter === "all" || (statusFilter === "suspended" ? user.status === "suspended" : user.status !== "suspended")));
  const selectedUser = allUsers.find((user) => user.id === selectedUserId) ?? null;
  const filteredUserIds = filteredUsers.map((user) => user.id);
  const allFilteredSelected = filteredUserIds.length > 0 && filteredUserIds.every((userId) => selectedUserIds.has(userId));
  const bulkSelectionOverLimit = selectedUserIds.size > 50;
  const toggleUserSelection = (userId: string) => setSelectedUserIds((current) => { const next = new Set(current); if (next.has(userId)) next.delete(userId); else next.add(userId); return next; });
  const toggleAllFiltered = () => setSelectedUserIds((current) => { const next = new Set(current); if (allFilteredSelected) filteredUserIds.forEach((userId) => next.delete(userId)); else filteredUserIds.forEach((userId) => next.add(userId)); return next; });
  const closeBulkConfirmation = () => { if (bulkProcessing) return; setBulkAction(null); setBulkConfirmation(""); };
  const confirmBulkAction = async () => {
    if (!bulkAction || !selectedUserIds.size || (bulkAction === "delete" && bulkConfirmation !== "DELETE USERS")) return;
    setBulkProcessing(true);
    setBulkFeedback(null);
    try {
      const result = await onBulkAccountAction(Array.from(selectedUserIds), bulkAction, bulkAction === "delete" ? bulkConfirmation : undefined);
      const succeeded = result.succeeded ?? 0;
      const failed = result.failed ?? 0;
      setBulkFeedback({ type: failed ? "warning" : "success", text: failed ? `${formatNumber(succeeded)} accounts processed, ${formatNumber(failed)} failed. Review the alert for details.` : `${formatNumber(succeeded)} accounts processed successfully.` });
      setSelectedUserIds(new Set());
      setBulkAction(null);
      setBulkConfirmation("");
    } catch (error) {
      setBulkFeedback({ type: "error", text: error instanceof Error ? error.message : "Could not process the selected accounts." });
    } finally {
      setBulkProcessing(false);
    }
  };
  return <><div className="stat-grid"><StatCard label="Total users" value={formatNumber(data.metrics.totalUsers)} change="All time" icon="users" /><StatCard label="Daily active users" value={formatNumber(data.metrics.dau)} change="Today" icon="trend" tone="green" /><StatCard label="Monthly active users" value={formatNumber(data.metrics.mau)} change="Last 30 days" icon="grid" tone="violet" /><StatCard label="Referral signups" value={formatNumber(data.metrics.referredUsers)} change={`${data.metrics.totalUsers ? Math.round((data.metrics.referredUsers / data.metrics.totalUsers) * 100) : 0}% of users`} icon="arrow" tone="yellow" /></div><section className="admin-panel full-panel"><PanelHeading eyebrow="Retention signal" title="User activity" action={<div className="period-switch"><button className={period === "daily" ? "selected" : ""} onClick={() => setPeriod("daily")}>30 days</button><button className={period === "monthly" ? "selected" : ""} onClick={() => setPeriod("monthly")}>12 months</button></div>} /><LineChart data={activeTrend} dataKey="activeUsers" height={280} /></section><div className="user-directory-grid"><section className="admin-panel"><PanelHeading eyebrow="Directory" title="All users" action={<div className="directory-actions"><button className="panel-link" onClick={() => downloadCsv("gabvia-users.csv", ["Name", "Username", "Language", "GAB Points", "Messages", "Conversations", "Joined"], filteredUsers.map((user) => [user.name, user.username, user.language, user.points, user.messages, user.conversations, formatDate(user.createdAt)]))}><Icon name="download" size={13} /> Export</button><select className="directory-status-filter" aria-label="Filter users by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | "active" | "suspended")}><option value="all">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option></select><span className="directory-count">{formatNumber(filteredUsers.length)} shown</span></div>} /><div className="user-search"><Icon name="search" size={14} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, username, or language" /></div>{selectedUserIds.size > 0 && <div className="bulk-action-toolbar"><span><strong>{formatNumber(selectedUserIds.size)}</strong> selected{bulkSelectionOverLimit ? " · Select 50 or fewer" : ""}</span><button className="bulk-action-suspend" onClick={() => setBulkAction("suspend")} disabled={bulkProcessing || bulkSelectionOverLimit}>Suspend selected</button><button className="bulk-action-restore" onClick={() => setBulkAction("restore")} disabled={bulkProcessing || bulkSelectionOverLimit}>Restore selected</button><button className="bulk-action-delete" onClick={() => setBulkAction("delete")} disabled={bulkProcessing || bulkSelectionOverLimit}>Delete selected</button><button className="bulk-action-clear" onClick={() => setSelectedUserIds(new Set())} disabled={bulkProcessing}>Clear</button></div>}{bulkFeedback && <div className={`bulk-action-feedback ${bulkFeedback.type}`} role="status">{bulkFeedback.text}</div>}<UserTable users={filteredUsers} onSelect={(user) => setSelectedUserId(user.id)} selectedUserId={selectedUserId ?? undefined} selectable selectedUserIds={selectedUserIds} allSelected={allFilteredSelected} onToggleAll={toggleAllFiltered} onToggleSelect={toggleUserSelection} /></section></div><UserDetailsModal user={selectedUser} onClose={() => setSelectedUserId(null)} onAccountAction={onAccountAction} onAddPoints={onAddPoints} />{bulkAction && <BulkAccountConfirmationModal action={bulkAction} count={selectedUserIds.size} confirmation={bulkConfirmation} setConfirmation={setBulkConfirmation} processing={bulkProcessing} onCancel={closeBulkConfirmation} onConfirm={() => void confirmBulkAction()} />}</>;
}

function InsightsSection({ data }: { data: DashboardData }) {
  const insights = data.insights ?? emptyData.insights;
  const retention = insights.retention ?? [];
  const funnel = insights.funnel ?? [];
  const features = insights.features ?? [];
  const maxFunnel = Math.max(...funnel.map((item) => item.value), 1);
  const maxFeature = Math.max(...features.map((item) => item.value), 1);
  const moderation = { ...emptyData.insights.moderation, ...(insights.moderation ?? {}) };
  const system = { ...emptyData.insights.system, ...(insights.system ?? {}), paymentProviders: insights.system?.paymentProviders ?? emptyData.insights.system.paymentProviders };
  const auditLogs = data.auditLogs ?? [];
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(null);
  return <><div className="stat-grid">{retention.map((item) => <StatCard key={item.label} label={`${item.label} retention`} value={`${item.rate}%`} change={`${formatNumber(item.retained)} of ${formatNumber(item.eligible)} eligible`} icon="trend" tone={item.label === "D1" ? "green" : item.label === "D7" ? "violet" : "yellow"} />)}<StatCard label="Suspended accounts" value={formatNumber(moderation.suspendedUsers)} change={`${formatNumber(moderation.activeUsers)} active profiles`} icon="users" tone="yellow" /></div><div className="admin-two-column"><section className="admin-panel"><PanelHeading eyebrow="Retention" title="Cohort return rate" /><div className="retention-list">{retention.map((item) => <div className="retention-row" key={item.label}><div><strong>{item.label}</strong><span>{formatNumber(item.retained)} returned users</span></div><b>{item.rate}%</b><div className="retention-bar"><i style={{ width: `${item.rate}%` }} /></div></div>)}{retention.length === 0 && <EmptyState text="Retention data will appear as users create activity." />}</div></section><section className="admin-panel"><PanelHeading eyebrow="Activation" title="User funnel" /><div className="funnel-list">{funnel.map((item, index) => <div className="funnel-row" key={item.label}><div className="funnel-label"><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.label}</strong><b>{formatNumber(item.value)}</b></div><div className="funnel-bar"><i style={{ width: `${(item.value / maxFunnel) * 100}%` }} /></div></div>)}</div></section></div><div className="admin-two-column"><section className="admin-panel"><PanelHeading eyebrow="Product pulse" title="Feature usage" /><div className="feature-usage-list">{features.map((item) => <div className="feature-usage-row" key={item.label}><div><span>{item.label}</span><b>{formatNumber(item.value)}</b></div><div className="feature-usage-bar"><i style={{ width: `${(item.value / maxFeature) * 100}%` }} /></div></div>)}</div></section><section className="admin-panel"><PanelHeading eyebrow="Trust & safety" title="Account health" /><div className="health-summary"><div><span>Active profiles</span><strong>{formatNumber(moderation.activeUsers)}</strong></div><div className="health-danger"><span>Suspended</span><strong>{formatNumber(moderation.suspendedUsers)}</strong></div><div><span>Reports</span><strong>{moderation.reports === null ? "Unavailable" : formatNumber(moderation.reports)}</strong></div></div><p className="panel-note">Reports are loaded from the product reports collection and can be reviewed when reports exist.</p></section></div><section className="admin-panel system-health-panel"><PanelHeading eyebrow="Operations" title="System health" action={<span className={`health-status ${system.status}`}>{system.status}</span>} /><div className="system-health-grid"><div><span>Profiles</span><strong>{formatNumber(system.profileRecords)}</strong></div><div><span>Messages</span><strong>{formatNumber(system.messageRecords)}</strong></div><div><span>Conversations</span><strong>{formatNumber(system.conversationRecords)}</strong></div><div><span>Translations</span><strong>{formatNumber(system.translationRecords)}</strong></div>{system.paymentProviders.map((provider) => <div key={provider.name}><span>{provider.name}</span><strong className={provider.configured ? "provider-ok" : "provider-offline"}>{provider.configured ? "Configured" : "Not configured"}</strong></div>)}</div></section><section className="admin-panel audit-panel"><PanelHeading eyebrow="Security" title="Admin audit log" action={<span className="directory-count">{formatNumber(auditLogs.length)} recent events</span>} />{auditLogs.length === 0 ? <EmptyState text="No account actions have been recorded yet." /> : <div className="audit-list">{auditLogs.map((entry) => <button className="audit-row" key={entry.id} onClick={() => setSelectedAuditLog(entry)}><span className={`audit-action ${entry.action}`}>{entry.action}</span><div><strong>{entry.adminEmail}</strong><small>Target: {entry.userId}</small></div><time>{formatDate(entry.createdAt)}</time></button>)}</div>}</section>{selectedAuditLog && <AuditLogModal entry={selectedAuditLog} onClose={() => setSelectedAuditLog(null)} />}</>;
}

function AuditLogModal({ entry, onClose }: { entry: AuditLog; onClose: () => void }) {
  return <div className="admin-detail-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="audit-detail-modal" role="dialog" aria-modal="true" aria-labelledby="audit-detail-title"><button className="admin-modal-close" onClick={onClose} aria-label="Close audit log details"><Icon name="close" size={17} /></button><span className="detail-kicker">Security event</span><h2 id="audit-detail-title">{entry.action}</h2><p className="audit-detail-subtitle">Account action performed by {entry.adminEmail}</p><div className="audit-detail-grid"><DetailRow label="Target user ID" value={entry.userId} /><DetailRow label="Time" value={formatDateTime(entry.createdAt)} /><DetailRow label="Location" value={entry.location} /><DetailRow label="IP address" value={entry.ipAddress} /><DetailRow label="Operating system" value={entry.operatingSystem} /><DetailRow label="Browser" value={entry.browser} /><DetailRow label="User agent" value={entry.userAgent} /></div><p className="panel-note">Location is approximate and comes from the request network. Older events may show “Not captured” because this metadata was not stored at the time.</p></section></div>;
}

function MessagingSection({ data, activeTrend, period, setPeriod, token }: { data: DashboardData; activeTrend: TrendPoint[]; period: "daily" | "monthly"; setPeriod: (period: "daily" | "monthly") => void; token: string }) {
  return <><div className="stat-grid"><StatCard label="All messages" value={formatNumber(data.metrics.totalMessages)} change="Across all conversations" icon="message" /><StatCard label="This month" value={formatNumber(data.metrics.messagesThisMonth)} change="Message volume" icon="trend" tone="green" /><StatCard label="Translations" value={formatNumber(data.metrics.totalTranslations)} change="Translation jobs" icon="globe" tone="violet" /><StatCard label="Conversations" value={formatNumber(data.metrics.totalConversations)} change={`${formatNumber(data.metrics.groupConversations)} groups`} icon="users" tone="yellow" /></div><section className="admin-panel full-panel"><PanelHeading eyebrow="Usage" title="Message volume" action={<div className="period-switch"><button className={period === "daily" ? "selected" : ""} onClick={() => setPeriod("daily")}>30 days</button><button className={period === "monthly" ? "selected" : ""} onClick={() => setPeriod("monthly")}>12 months</button></div>} /><div className="big-chart-stat"><strong>{formatNumber(data.metrics.messagesThisMonth)}</strong><span><Icon name="message" size={13} /> messages this month</span></div><LineChart data={activeTrend} dataKey="messages" color="#32b99a" height={280} /></section><div className="admin-two-column"><section className="admin-panel conversation-breakdown"><PanelHeading eyebrow="Conversation mix" title="How people connect" /><div className="donut-row"><div className="donut" style={{ background: `conic-gradient(#287dff 0 ${data.metrics.totalConversations ? (data.metrics.directConversations / data.metrics.totalConversations) * 100 : 0}%, #d8c4ff 0 100%)` }}><div>{formatNumber(data.metrics.totalConversations)}</div></div><div className="donut-legend"><span><i className="blue-dot" /> Direct <b>{formatNumber(data.metrics.directConversations)}</b></span><span><i className="violet-dot" /> Groups <b>{formatNumber(data.metrics.groupConversations)}</b></span></div></div></section><section className="admin-panel"><PanelHeading eyebrow="Economy" title="Gab points in circulation" /><div className="economy-number">{formatNumber(data.metrics.totalGabPoints)} <small>GAB</small></div><p className="panel-note">Points currently held across user profiles. Purchases are converted into points in the app.</p></section></div><AdminEmailComposer token={token} userCount={data.metrics.totalUsers} waitlistCount={data.metrics.waitlistCount} /></>;
}

function AdminEmailComposer({ token, userCount, waitlistCount }: { token: string; userCount: number; waitlistCount: number }) {
  const [target, setTarget] = useState<"users" | "waitlist" | "all">("users");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const estimatedCount = target === "users" ? userCount : target === "waitlist" ? waitlistCount : userCount + waitlistCount;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/admin/email", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ target, subject, message }) });
      const payload = await response.json() as { ok?: boolean; sent?: number; batches?: number; error?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Could not send the email campaign.");
      setFeedback({ type: "success", text: `Campaign sent to ${formatNumber(payload.sent ?? 0)} recipients in ${payload.batches ?? 1} batch${payload.batches === 1 ? "" : "es"}.` });
      setSubject("");
      setMessage("");
    } catch (sendError) {
      setFeedback({ type: "error", text: sendError instanceof Error ? sendError.message : "Could not send the email campaign." });
    } finally {
      setSending(false);
    }
  };

  return <section className="admin-panel full-panel admin-email-panel"><PanelHeading eyebrow="Communications" title="Email your community" /><p className="admin-email-intro">Send a plain-text announcement through Resend to registered Gabvia users, waitlist contacts, or both groups.</p><form className="admin-email-form" onSubmit={submit}><div className="admin-email-form-grid"><label>Recipients<select value={target} onChange={(event) => setTarget(event.target.value as "users" | "waitlist" | "all")}><option value="users">Registered users ({formatNumber(userCount)})</option><option value="waitlist">Waitlist users ({formatNumber(waitlistCount)})</option><option value="all">Everyone ({formatNumber(estimatedCount)})</option></select></label><label>Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={160} placeholder="Important news from Gabvia" required /></label></div><label>Message<textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={20000} rows={9} placeholder="Write your announcement here…" required /></label><div className="admin-email-form-footer"><span>{formatNumber(estimatedCount)} contacts selected · {message.length.toLocaleString()} / 20,000 characters</span><button className="admin-email-send" type="submit" disabled={sending}>{sending ? "Sending…" : "Send email"}<Icon name="arrow" size={16} /></button></div>{feedback && <div className={`admin-email-feedback ${feedback.type}`}>{feedback.text}</div>}</form><p className="panel-note">The sender must be a verified Resend domain. Firebase Auth emails are resolved server-side; waitlist emails come from the waitlist collection.</p></section>;
}

function RevenueSection({ data, maxRevenue, chartCurrency, availableCurrencies, selectedCurrency, onCurrencyChange }: { data: DashboardData; maxRevenue: number; chartCurrency: string; availableCurrencies: string[]; selectedCurrency: string; onCurrencyChange: (currency: string) => void }) {
  const chartValue = (month: DashboardData["trends"]["revenue"][number]) => month.byCurrency.find((total) => total.currency === chartCurrency)?.amount ?? 0;
  const grossRevenue = data.metrics.grossRevenueByCurrency.find((total) => total.currency === chartCurrency)?.amount ?? 0;
  const settledRevenue = data.metrics.settledRevenueByCurrency.find((total) => total.currency === chartCurrency)?.amount ?? 0;
  const currencyTransactions = data.paymentTransactions.filter((transaction) => transaction.currency.toUpperCase() === chartCurrency);
  const averagePayment = currencyTransactions.length ? currencyTransactions.reduce((sum, transaction) => sum + (transaction.amount ?? 0), 0) / currencyTransactions.length : 0;
  const allTransactions = data.paymentTransactions ?? [];
  const transactions = allTransactions.slice(0, 200);
  return <><div className="stat-grid"><StatCard label={`Gross revenue · ${chartCurrency}`} value={formatMoney(grossRevenue, chartCurrency)} change="Selected currency" icon="wallet" tone="yellow" /><StatCard label={`Settled revenue · ${chartCurrency}`} value={formatMoney(settledRevenue, chartCurrency)} change="Selected currency" icon="trend" tone="green" /><StatCard label="Paid transactions" value={formatNumber(data.metrics.paidTransactions)} change="Successful payments" icon="message" /><StatCard label={`Average payment · ${chartCurrency}`} value={averagePayment ? formatMoney(averagePayment, chartCurrency) : "—"} change="Selected currency" icon="arrow" tone="violet" /></div><section className="admin-panel full-panel"><PanelHeading eyebrow="Monetization" title={`Revenue by month · ${chartCurrency}`} action={<div className="revenue-heading-actions"><label className="revenue-currency-control">Currency<select value={selectedCurrency} onChange={(event) => onCurrencyChange(event.target.value)} aria-label="Select revenue currency">{availableCurrencies.length ? availableCurrencies.map((currency) => <option key={currency} value={currency}>{currency}</option>) : <option value={chartCurrency}>{chartCurrency}</option>}</select></label><button className="panel-link" onClick={() => downloadCsv("gabvia-revenue.csv", ["Month", "Gross by currency", "Settled by currency", "Transactions"], data.trends.revenue.map((month) => [month.month, formatCurrencyTotals(month.byCurrency), formatCurrencyTotals(month.settledByCurrency), month.count]))}><Icon name="download" size={13} /> Export</button></div>} /><div className="revenue-bars">{data.trends.revenue.map((month) => { const value = chartValue(month); return <div className="revenue-bar-column" key={month.month}><div className="revenue-bar-value">{value ? formatMoney(value, chartCurrency) : "—"}</div><div className="revenue-bar" style={{ height: `${Math.max((value / maxRevenue) * 180, value ? 8 : 2)}px` }} /><span>{month.label}</span></div>; })}</div><p className="panel-note">The chart uses {chartCurrency}. Store prices are localized, so currencies are never added together.</p></section><div className="admin-two-column"><section className="admin-panel"><PanelHeading eyebrow="Providers" title="Payment performance" /><div className="provider-list">{data.breakdowns.providers.map((provider) => <div className="provider-row" key={provider.provider}><span className={`provider-logo ${provider.provider.toLowerCase().replaceAll(" ", "-")}`}>{provider.provider.slice(0, 1)}</span><div><strong>{provider.provider}</strong><small>{formatNumber(provider.transactions)} transactions · {formatCurrencyTotals(provider.grossByCurrency)}</small></div><b>{formatCurrencyTotals(provider.grossByCurrency)}</b></div>)}</div></section><section className="admin-panel finance-note"><PanelHeading eyebrow="Revenue tracking" title="Store and web payments" /><p>Firebase payment_transactions is the operational ledger. RevenueCat purchases are labeled by store and product, while Flutterwave and Monnify remain available for web payments.</p><span><Icon name="trend" size={14} /> Totals are separated by currency</span></section></div><section className="admin-panel full-panel payment-activity-panel"><PanelHeading eyebrow="Payment activity" title="Recent purchases" action={<button className="panel-link" onClick={() => downloadCsv("gabvia-payment-activity.csv", ["Date", "Provider", "Store", "Product", "Points", "Amount", "Status", "Customer", "Reference"], allTransactions.map((transaction) => [formatDate(transaction.createdAt), transaction.provider, transaction.store, transaction.productId, transaction.points ?? "", transaction.amount === null ? "" : formatMoney(transaction.amount, transaction.currency), transaction.status, transaction.customer, transaction.reference]))}><Icon name="download" size={13} /> Export all</button>} />{transactions.length === 0 ? <EmptyState text="No verified purchases have been recorded yet." /> : <div className="payment-activity-table"><div className="payment-activity-head"><span>Purchase</span><span>Store</span><span>GAB points</span><span>Amount</span><span>Status</span><span>Customer</span><span>Date</span></div>{transactions.map((transaction) => <div className="payment-activity-row" key={transaction.id}><div><strong>{transaction.provider}{transaction.isTest ? " · Test" : ""}</strong><small>{transaction.productId || transaction.reference}</small></div><span>{transaction.store}</span><span>{transaction.points ? formatNumber(transaction.points) : "—"}</span><span>{transaction.amount === null ? "Store amount pending" : formatMoney(transaction.amount, transaction.currency)}</span><b className={`payment-status ${transaction.status.toLowerCase()}`}>{transaction.status}</b><span className="payment-customer">{transaction.customer}</span><time>{formatDate(transaction.createdAt)}</time></div>)}</div>}{allTransactions.length > transactions.length && <p className="panel-note">Showing the latest {transactions.length} of {allTransactions.length} transactions. Use Export all for the complete ledger.</p>}</section></>;
}

function PanelHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return <div className="panel-heading"><div><span>{eyebrow}</span><h2>{title}</h2></div>{action}</div>;
}

function UserTable({ users, onSelect, selectedUserId, selectable = false, selectedUserIds = new Set<string>(), allSelected = false, onToggleAll, onToggleSelect }: { users: UserSummary[]; onSelect?: (user: UserSummary) => void; selectedUserId?: string; selectable?: boolean; selectedUserIds?: Set<string>; allSelected?: boolean; onToggleAll?: () => void; onToggleSelect?: (userId: string) => void }) {
  if (users.length === 0) return <EmptyState text="No users found yet." />;
  return <div className="user-table"><div className={`user-table-header ${selectable ? "user-table-selectable" : ""}`}>{selectable && <span className="user-select-cell"><input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label="Select all filtered users" /></span>}<span>User</span><span>Language</span><span>GAB Points</span><span>Messages</span><span>Joined</span></div>{users.map((user) => <div className={`user-table-row ${selectable ? "user-table-selectable" : ""} ${user.status === "suspended" ? "suspended" : ""} ${selectedUserId === user.id ? "selected" : ""}`} key={user.id} onClick={() => onSelect?.(user)} onKeyDown={(event) => { if (onSelect && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onSelect(user); } }} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined}>{selectable && <span className="user-select-cell" onClick={(event) => event.stopPropagation()}><input type="checkbox" checked={selectedUserIds.has(user.id)} onChange={() => onToggleSelect?.(user.id)} aria-label={`Select ${user.name}`} /></span>}<div className="table-user"><span className={`table-avatar ${user.status === "suspended" ? "suspended" : ""}`}>{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>@{user.username}{user.status === "suspended" && <span className="user-suspended-badge">Suspended</span>}</small></span></div><span>{user.language}</span><b className="user-table-points">{formatNumber(user.points)} <small>GAB</small></b><b>{formatNumber(user.messages)}</b><span>{formatDate(user.createdAt)}</span></div>)}</div>;
}

type AccountAction = "suspend" | "restore" | "delete";

function UserDetailsModal({ user, onClose, onAccountAction, onAddPoints }: { user: UserSummary | null; onClose: () => void; onAccountAction: (userId: string, action: AccountAction, confirmation?: string) => Promise<void>; onAddPoints: (userId: string, points: number, reason?: string) => Promise<unknown> }) {
  const [confirmAction, setConfirmAction] = useState<AccountAction | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [processingAction, setProcessingAction] = useState<AccountAction | null>(null);
  const [addPointsOpen, setAddPointsOpen] = useState(false);
  if (!user) return null;
  const isSuspended = user.status === "suspended";
  const closeConfirmation = () => { setConfirmAction(null); setDeleteConfirmation(""); };
  const closeModal = () => { closeConfirmation(); setAddPointsOpen(false); onClose(); };
  const confirmAccountAction = async () => {
    if (!confirmAction || (confirmAction === "delete" && deleteConfirmation !== "DELETE")) return;
    const action = confirmAction;
    setProcessingAction(action);
    try {
      await onAccountAction(user.id, action, action === "delete" ? deleteConfirmation : undefined);
      closeConfirmation();
      if (action === "delete") onClose();
    } finally {
      setProcessingAction(null);
    }
  };
  return <div className="admin-detail-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !processingAction && !addPointsOpen) closeModal(); }}><section className="user-details-modal" role="dialog" aria-modal="true" aria-labelledby="user-details-title"><button className="admin-modal-close" onClick={closeModal} aria-label="Close user details" disabled={Boolean(processingAction) || addPointsOpen}><Icon name="close" size={17} /></button><div className="user-detail-top"><span className="user-detail-avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><span className="detail-kicker">User profile</span><h2 id="user-details-title">{user.name}</h2><p>@{user.username}</p></div><span className={`user-status ${isSuspended ? "suspended" : ""}`}>{isSuspended ? "Suspended" : "Active profile"}</span></div><div className="user-detail-id">ID <code>{user.id}</code></div><div className="detail-points-card"><div className="detail-points-left"><div className="detail-points-coin"><Icon name="wallet" size={20} /></div><div className="detail-points-info"><span className="detail-points-label">GAB POINTS BALANCE</span><div className="detail-points-balance"><strong>{formatNumber(user.points)}</strong><span>GAB</span></div></div></div><button type="button" className="detail-add-points-btn" onClick={() => setAddPointsOpen(true)} disabled={Boolean(processingAction)}>+ Add GAB points</button></div><div className="detail-stat-grid"><div><span>Messages</span><strong>{formatNumber(user.messages)}</strong></div><div><span>Conversations</span><strong>{formatNumber(user.conversations)}</strong></div><div><span>Voice notes</span><strong>{formatNumber(user.voiceMessages)}</strong></div><div><span>Translations</span><strong>{formatNumber(user.translations)}</strong></div></div><div className="detail-section"><span className="detail-kicker">Profile</span><DetailRow label="Language" value={user.language} /><DetailRow label="GAB points" value={`${formatNumber(user.points)} GAB`} /><DetailRow label="Bonus plan" value={user.bonusPlan} /><DetailRow label="Signup position" value={user.signupPosition ? `#${user.signupPosition}` : "—"} /><DetailRow label="Joined" value={formatDate(user.createdAt)} /><DetailRow label="Last active" value={formatDate(user.lastActive)} /></div><div className="detail-section"><span className="detail-kicker">Referrals</span><DetailRow label="Referred by" value={user.referredBy} /><DetailRow label="Referrer ID" value={user.referredById ?? "—"} /><DetailRow label="Referral code" value={user.referralCode} /><DetailRow label="Users referred" value={formatNumber(user.referrals)} /></div><div className="detail-section"><span className="detail-kicker">Message breakdown</span><DetailRow label="Text messages" value={formatNumber(user.textMessages)} /><DetailRow label="Voice messages" value={formatNumber(user.voiceMessages)} /></div><div className="modal-action-footer"><button type="button" className="account-add-points-button" onClick={() => setAddPointsOpen(true)} disabled={Boolean(processingAction)}>+ Add GAB points</button><button className="account-suspend-button" onClick={() => setConfirmAction(isSuspended ? "restore" : "suspend")} disabled={Boolean(processingAction)}>{isSuspended ? "Restore account" : "Suspend account"}</button><button className="account-delete-button" onClick={() => setConfirmAction("delete")} disabled={Boolean(processingAction)}>Delete account</button></div></section>{confirmAction && <AccountConfirmationModal action={confirmAction} user={user} deleteConfirmation={deleteConfirmation} setDeleteConfirmation={setDeleteConfirmation} processing={processingAction === confirmAction} onCancel={closeConfirmation} onConfirm={() => void confirmAccountAction()} />}{addPointsOpen && <AddPointsModal user={user} onClose={() => setAddPointsOpen(false)} onAddPoints={onAddPoints} />}</div>;
}

function AccountConfirmationModal({ action, user, deleteConfirmation, setDeleteConfirmation, processing, onCancel, onConfirm }: { action: AccountAction; user: UserSummary; deleteConfirmation: string; setDeleteConfirmation: (value: string) => void; processing: boolean; onCancel: () => void; onConfirm: () => void }) {
  const isDelete = action === "delete";
  const isRestore = action === "restore";
  const title = isDelete ? "Delete this account permanently?" : isRestore ? "Restore this account?" : "Suspend this account?";
  const description = isDelete ? "This removes the Firebase Auth account and its profile permanently. Shared conversations and messages will not be removed." : isRestore ? "This account will be allowed to sign in and use Gabvia again." : "The user will be signed out and blocked from signing in until the account is restored.";
  const actionLabel = isDelete ? "Delete permanently" : isRestore ? "Restore account" : "Suspend account";
  const processingLabel = isDelete ? "Deleting account…" : isRestore ? "Restoring account…" : "Suspending account…";
  return <div className="account-confirm-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !processing) onCancel(); }}><section className={`account-confirm-modal ${isDelete ? "danger" : isRestore ? "restore" : "suspend"}`} role="alertdialog" aria-modal="true" aria-labelledby="account-confirm-title"><div className="account-confirm-icon"><Icon name={isDelete ? "close" : "users"} size={20} /></div><h3 id="account-confirm-title">{title}</h3><p>{description}</p><div className="account-confirm-user"><span className="table-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>@{user.username}</small></span></div>{isDelete && <label className="account-confirm-label">Type <b>DELETE</b> to confirm<input value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} placeholder="DELETE" autoComplete="off" autoFocus disabled={processing} /></label>}{processing && <div className="account-processing-feedback" role="status" aria-live="polite"><span className="account-processing-spinner" />{processingLabel}</div>}<div className="account-confirm-actions"><button onClick={onCancel} disabled={processing}>Cancel</button><button className={isDelete ? "confirm-danger" : "confirm-primary"} disabled={processing || (isDelete && deleteConfirmation !== "DELETE")} onClick={onConfirm}>{processing ? processingLabel : actionLabel}</button></div></section></div>;
}

function BulkAccountConfirmationModal({ action, count, confirmation, setConfirmation, processing, onCancel, onConfirm }: { action: AccountAction; count: number; confirmation: string; setConfirmation: (value: string) => void; processing: boolean; onCancel: () => void; onConfirm: () => void }) {
  const isDelete = action === "delete";
  const isRestore = action === "restore";
  const title = isDelete ? "Delete selected accounts permanently?" : isRestore ? "Restore selected accounts?" : "Suspend selected accounts?";
  const description = isDelete ? `This will permanently delete ${count} Firebase Auth account${count === 1 ? "" : "s"} and profile${count === 1 ? "" : "s"}. Shared conversations and messages will not be removed.` : isRestore ? `${count} selected account${count === 1 ? "" : "s"} will be allowed to sign in again.` : `${count} selected account${count === 1 ? "" : "s"} will be signed out and blocked from signing in.`;
  const actionLabel = isDelete ? "Delete selected" : isRestore ? "Restore selected" : "Suspend selected";
  const processingLabel = isDelete ? "Deleting accounts…" : isRestore ? "Restoring accounts…" : "Suspending accounts…";
  return <div className="account-confirm-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !processing) onCancel(); }}><section className={`account-confirm-modal bulk-account-confirm-modal ${isDelete ? "danger" : isRestore ? "restore" : "suspend"}`} role="alertdialog" aria-modal="true" aria-labelledby="bulk-account-confirm-title"><div className="account-confirm-icon"><Icon name={isDelete ? "close" : "users"} size={20} /></div><h3 id="bulk-account-confirm-title">{title}</h3><p>{description}</p>{isDelete && <label className="account-confirm-label">Type <b>DELETE USERS</b> to confirm<input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="DELETE USERS" autoComplete="off" autoFocus disabled={processing} /></label>}{processing && <div className="account-processing-feedback" role="status" aria-live="polite"><span className="account-processing-spinner" />{processingLabel}</div>}<div className="account-confirm-actions"><button onClick={onCancel} disabled={processing}>Cancel</button><button className={isDelete ? "confirm-danger" : "confirm-primary"} disabled={processing || (isDelete && confirmation !== "DELETE USERS")} onClick={onConfirm}>{processing ? processingLabel : actionLabel}</button></div></section></div>;
}

function AddPointsModal({ user, onClose, onAddPoints }: { user: UserSummary; onClose: () => void; onAddPoints: (userId: string, points: number, reason?: string) => Promise<unknown> }) {
  const presets = [100, 200, 500, 1000, 2500, 5000];
  const [selectedPreset, setSelectedPreset] = useState<number | null>(500);
  const [customAmount, setCustomAmount] = useState<string>("500");
  const [reason, setReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<string | null>(null);

  const parsedPoints = Math.floor(Number(customAmount) || 0);
  const newBalance = Math.max(0, user.points + (parsedPoints > 0 ? parsedPoints : 0));

  const handleSelectPreset = (amount: number) => {
    setSelectedPreset(amount);
    setCustomAmount(String(amount));
    setError("");
  };

  const handleCustomChange = (val: string) => {
    setCustomAmount(val);
    const num = Number(val);
    if (presets.includes(num)) {
      setSelectedPreset(num);
    } else {
      setSelectedPreset(null);
    }
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (parsedPoints <= 0) {
      setError("Please enter a valid amount of points greater than 0.");
      return;
    }
    setProcessing(true);
    setError("");
    try {
      await onAddPoints(user.id, parsedPoints, reason.trim() || undefined);
      setSuccess(`Successfully added +${formatNumber(parsedPoints)} GAB points! New balance: ${formatNumber(newBalance)} GAB.`);
      setTimeout(() => {
        onClose();
      }, 1300);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add points.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="account-confirm-overlay add-points-overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !processing) onClose(); }}>
      <section className="account-confirm-modal add-points-modal" role="dialog" aria-modal="true" aria-labelledby="add-points-title">
        <button className="admin-modal-close" onClick={onClose} aria-label="Close" disabled={processing}>
          <Icon name="close" size={17} />
        </button>

        <div className="add-points-header">
          <div className="add-points-icon-badge">
            <Icon name="wallet" size={22} />
          </div>
          <div>
            <span className="utility-kicker">GAB POINTS MANAGEMENT</span>
            <h3 id="add-points-title">Add GAB Points</h3>
            <p className="add-points-subtitle">Credit usage points directly to this user&apos;s account.</p>
          </div>
        </div>

        <div className="account-confirm-user add-points-user-card">
          <span className="table-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{user.name}</strong>
            <small>@{user.username} · Current balance: <b>{formatNumber(user.points)} GAB</b></small>
          </div>
        </div>

        {success ? (
          <div className="add-points-success-banner" role="status">
            <span className="add-points-check">✓</span>
            <div>
              <strong>Points Added Successfully</strong>
              <p>{success}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="add-points-form">
            <div className="add-points-field">
              <label className="add-points-field-label">Quick select amount</label>
              <div className="add-points-presets">
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`add-points-preset-chip ${selectedPreset === p ? "active" : ""}`}
                    onClick={() => handleSelectPreset(p)}
                    disabled={processing}
                  >
                    +{formatNumber(p)}
                  </button>
                ))}
              </div>
            </div>

            <div className="add-points-field">
              <label className="add-points-field-label" htmlFor="points-amount-input">
                Points to credit
              </label>
              <div className="add-points-input-box">
                <input
                  id="points-amount-input"
                  type="number"
                  min="1"
                  step="1"
                  value={customAmount}
                  onChange={(e) => handleCustomChange(e.target.value)}
                  placeholder="e.g. 500"
                  required
                  disabled={processing}
                  autoFocus
                />
                <span className="add-points-unit">GAB</span>
              </div>
            </div>

            <div className="add-points-field">
              <label className="add-points-field-label" htmlFor="points-reason-input">
                Administrative note <small>(optional, logged in security audit)</small>
              </label>
              <input
                id="points-reason-input"
                type="text"
                maxLength={100}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Support compensation, promotional grant, milestone bonus"
                disabled={processing}
              />
            </div>

            <div className="add-points-summary-card">
              <div className="summary-card-row">
                <span>Current balance:</span>
                <b>{formatNumber(user.points)} GAB</b>
              </div>
              <div className="summary-card-arrow">
                + {formatNumber(parsedPoints > 0 ? parsedPoints : 0)} GAB
              </div>
              <div className="summary-card-row summary-card-total">
                <span>New projected balance:</span>
                <b className="summary-new-balance">{formatNumber(newBalance)} GAB</b>
              </div>
            </div>

            {error && <div className="add-points-error-msg">{error}</div>}

            <div className="account-confirm-actions">
              <button type="button" onClick={onClose} disabled={processing}>
                Cancel
              </button>
              <button
                type="submit"
                className="confirm-primary add-points-confirm-btn"
                disabled={processing || parsedPoints <= 0}
              >
                {processing ? "Crediting points…" : `Add +${formatNumber(parsedPoints || 0)} GAB Points`}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) { return <div className="detail-row"><span>{label}</span><b>{value}</b></div>; }

function WaitlistPanel({ entries }: { entries: WaitlistEntry[] }) {
  return <section className="admin-panel full-panel waitlist-panel"><PanelHeading eyebrow="Early access" title="Waitlist signups" action={<button className="panel-link" onClick={() => downloadCsv("gabvia-waitlist.csv", ["Name", "Email", "Country", "Language", "Use case", "Joined"], entries.map((entry) => [entry.name, entry.email, entry.country, entry.language, entry.useCase, formatDate(entry.createdAt)]))}><Icon name="download" size={13} /> Export</button>} />{entries.length === 0 ? <EmptyState text="No waitlist signups yet." /> : <div className="waitlist-table"><div className="waitlist-table-head"><span>Person</span><span>Location</span><span>Use case</span><span>Joined</span><span>Status</span></div>{entries.slice(0, 12).map((entry) => <div className="waitlist-table-row" key={entry.id}><div className="table-user"><span className="table-avatar waitlist-avatar">{entry.name.slice(0, 1).toUpperCase()}</span><span><strong>{entry.name}</strong><small>{entry.email}</small></span></div><span>{entry.country} · {entry.language}</span><span>{entry.useCase}</span><span>{formatDate(entry.createdAt)}</span><b>{entry.status}</b></div>)}</div>}</section>;
}

function EmptyState({ text }: { text: string }) { return <div className="empty-state">{text}</div>; }

function FeedbackSection({
  data,
  onFeedbackAction,
  initialSelectedTicketId,
  onOpenUserProfile,
}: {
  data: DashboardData;
  onFeedbackAction: (ticketId: string, action: "status" | "delete", status?: string) => Promise<void>;
  initialSelectedTicketId?: string | null;
  onOpenUserProfile?: (userId: string) => void;
}) {
  const allFeedback = data.feedback ?? [];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "in_progress" | "resolved">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(initialSelectedTicketId ?? null);
  const [actionFeedback, setActionFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const categories = Array.from(new Set(allFeedback.map((f) => f.category).filter(Boolean))).sort();

  const filtered = allFeedback.filter((item) => {
    const query = search.toLowerCase();
    const matchesSearch =
      !search ||
      `${item.ticketId} ${item.subject} ${item.name} ${item.email} ${item.message} ${item.category}`
        .toLowerCase()
        .includes(query);
    const normalizedStatus = (item.status || "new").toLowerCase();
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "new" ? normalizedStatus === "new" || !item.status : normalizedStatus === statusFilter);
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const selectedFeedback = allFeedback.find((f) => f.ticketId === selectedTicketId || f.id === selectedTicketId) ?? null;

  return (
    <>
      <div className="stat-grid">
        <StatCard
          label="Total queries & feedback"
          value={formatNumber(data.metrics.totalFeedback || allFeedback.length)}
          change="All time submissions"
          icon="chat"
        />
        <StatCard
          label="Needs attention"
          value={formatNumber(data.metrics.newFeedbackCount || allFeedback.filter((f) => f.status === "new" || !f.status).length)}
          change="Pending review"
          icon="bell"
          tone="yellow"
        />
        <StatCard
          label="In progress"
          value={formatNumber(data.metrics.inProgressFeedbackCount || allFeedback.filter((f) => f.status === "in_progress").length)}
          change="Being handled"
          icon="trend"
          tone="violet"
        />
        <StatCard
          label="Resolved"
          value={formatNumber(data.metrics.resolvedFeedbackCount || allFeedback.filter((f) => f.status === "resolved").length)}
          change="Completed"
          icon="check"
          tone="green"
        />
      </div>

      <section className="admin-panel full-panel">
        <PanelHeading
          eyebrow="Desk"
          title="All feedback & inquiries"
          action={
            <div className="directory-actions">
              <button
                className="panel-link"
                onClick={() =>
                  downloadCsv(
                    "gabvia-feedback.csv",
                    ["Ticket ID", "Subject", "Category", "Status", "Name", "Email", "User ID", "Date", "Message"],
                    filtered.map((item) => [
                      item.ticketId,
                      item.subject,
                      item.category,
                      item.status,
                      item.name,
                      item.email,
                      item.userId,
                      formatDate(item.createdAt),
                      item.message,
                    ])
                  )
                }
              >
                <Icon name="download" size={13} /> Export
              </button>
              <select
                className="directory-status-filter"
                aria-label="Filter feedback by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "new" | "in_progress" | "resolved")}
              >
                <option value="all">All statuses</option>
                <option value="new">New / Pending</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
              {categories.length > 0 && (
                <select
                  className="directory-status-filter"
                  aria-label="Filter feedback by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
              <span className="directory-count">{formatNumber(filtered.length)} shown</span>
            </div>
          }
        />

        <div className="user-search">
          <Icon name="search" size={14} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ticket ID, subject, message, sender name or email"
          />
        </div>

        {actionFeedback && (
          <div className={`bulk-action-feedback ${actionFeedback.type}`} role="status">
            {actionFeedback.text}
          </div>
        )}

        <FeedbackTable
          items={filtered}
          onSelect={(item) => setSelectedTicketId(item.ticketId || item.id)}
          selectedTicketId={selectedTicketId ?? undefined}
        />
      </section>

      {selectedFeedback && (
        <FeedbackDetailsModal
          item={selectedFeedback}
          onClose={() => setSelectedTicketId(null)}
          onStatusChange={async (status) => {
            try {
              await onFeedbackAction(selectedFeedback.ticketId || selectedFeedback.id, "status", status);
              setActionFeedback({ type: "success", text: `Ticket ${selectedFeedback.ticketId} marked as ${status.replace("_", " ")}.` });
            } catch (err) {
              setActionFeedback({ type: "error", text: err instanceof Error ? err.message : "Failed to update status." });
            }
          }}
          onDelete={async () => {
            try {
              await onFeedbackAction(selectedFeedback.ticketId || selectedFeedback.id, "delete");
              setSelectedTicketId(null);
              setActionFeedback({ type: "success", text: `Ticket ${selectedFeedback.ticketId} deleted successfully.` });
            } catch (err) {
              setActionFeedback({ type: "error", text: err instanceof Error ? err.message : "Failed to delete ticket." });
            }
          }}
          onOpenUserProfile={onOpenUserProfile}
        />
      )}
    </>
  );
}

function FeedbackTable({
  items,
  onSelect,
  selectedTicketId,
}: {
  items: FeedbackItem[];
  onSelect: (item: FeedbackItem) => void;
  selectedTicketId?: string;
}) {
  if (items.length === 0) return <EmptyState text="No feedback or support queries found." />;

  return (
    <div className="feedback-table">
      <div className="feedback-table-header">
        <span>Ticket / Sender</span>
        <span>Category</span>
        <span>Subject & Message</span>
        <span>Status</span>
        <span>Received</span>
      </div>
      {items.map((item) => {
        const isSelected = selectedTicketId === item.ticketId || selectedTicketId === item.id;
        const normalizedStatus = (item.status || "new").toLowerCase();
        return (
          <div
            key={item.id || item.ticketId}
            className={`feedback-table-row ${isSelected ? "selected" : ""} status-${normalizedStatus}`}
            onClick={() => onSelect(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(item);
              }
            }}
          >
            <div className="feedback-sender-cell">
              <span className={`table-avatar feedback-avatar ${normalizedStatus}`}>
                {(item.name || item.email || "F").slice(0, 1).toUpperCase()}
              </span>
              <div>
                <strong>{item.name || "Anonymous user"}</strong>
                <small className="feedback-sender-sub">
                  <code>{item.ticketId}</code>
                  {item.email && item.email !== "unspecified" && <span> · {item.email}</span>}
                </small>
              </div>
            </div>

            <div className="feedback-category-cell">
              <span className="feedback-category-badge">{item.category || "General"}</span>
            </div>

            <div className="feedback-content-cell">
              <strong className="feedback-subject">{item.subject}</strong>
              <p className="feedback-snippet">{item.message}</p>
            </div>

            <div className="feedback-status-cell">
              <span className={`feedback-status-pill ${normalizedStatus}`}>
                <i className="status-dot" />
                {normalizedStatus === "in_progress" ? "In progress" : normalizedStatus === "resolved" ? "Resolved" : "New"}
              </span>
            </div>

            <div className="feedback-date-cell">
              <time>{formatDate(item.createdAt)}</time>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FeedbackDetailsModal({
  item,
  onClose,
  onStatusChange,
  onDelete,
  onOpenUserProfile,
}: {
  item: FeedbackItem;
  onClose: () => void;
  onStatusChange: (status: "new" | "in_progress" | "resolved") => Promise<void>;
  onDelete: () => Promise<void>;
  onOpenUserProfile?: (userId: string) => void;
}) {
  const [updating, setUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const normalizedStatus = (item.status || "new").toLowerCase();

  const handleCopyEmail = () => {
    if (!item.email || item.email === "unspecified") return;
    navigator.clipboard.writeText(item.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetStatus = async (status: "new" | "in_progress" | "resolved") => {
    setUpdating(true);
    try {
      await onStatusChange(status);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    setUpdating(true);
    try {
      await onDelete();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      className="admin-detail-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !updating) onClose();
      }}
    >
      <section className="user-details-modal feedback-details-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-detail-title">
        <button className="admin-modal-close" onClick={onClose} aria-label="Close modal" disabled={updating}>
          <Icon name="close" size={17} />
        </button>

        <div className="user-detail-top">
          <span className={`user-detail-avatar feedback-modal-avatar ${normalizedStatus}`}>
            {(item.name || item.email || "F").slice(0, 1).toUpperCase()}
          </span>
          <div>
            <div className="feedback-modal-kicker-row">
              <span className="detail-kicker">SUPPORT TICKET</span>
              <span className={`feedback-status-pill ${normalizedStatus}`}>
                <i className="status-dot" />
                {normalizedStatus === "in_progress" ? "In progress" : normalizedStatus === "resolved" ? "Resolved" : "New"}
              </span>
            </div>
            <h2 id="feedback-detail-title">{item.subject}</h2>
            <p>Ticket ID: <code>{item.ticketId}</code></p>
          </div>
        </div>

        <div className="detail-section">
          <span className="detail-kicker">Submitter details</span>
          <DetailRow label="Name" value={item.name || "Anonymous user"} />
          <div className="detail-row">
            <span>Email</span>
            <div className="feedback-email-actions">
              <b>{item.email || "unspecified"}</b>
              {item.email && item.email !== "unspecified" && (
                <>
                  <button type="button" className="feedback-mini-btn" onClick={handleCopyEmail}>
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <a
                    href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(
                      `Re: [${item.ticketId}] ${item.subject}`
                    )}`}
                    className="feedback-mini-btn mail-btn"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Reply email <Icon name="arrow" size={11} />
                  </a>
                </>
              )}
            </div>
          </div>
          <DetailRow label="Category" value={item.category || "General"} />
          <DetailRow label="Submitted at" value={formatDateTime(item.createdAt)} />
          {item.userId && item.userId !== "guest" && (
            <div className="detail-row">
              <span>Account</span>
              <div className="feedback-email-actions">
                <code>{item.userId}</code>
                {onOpenUserProfile && (
                  <button
                    type="button"
                    className="feedback-mini-btn"
                    onClick={() => {
                      onClose();
                      onOpenUserProfile(item.userId);
                    }}
                  >
                    View profile
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="detail-section">
          <span className="detail-kicker">Full query / feedback description</span>
          <div className="feedback-full-message">
            {item.message}
          </div>
        </div>

        <div className="feedback-modal-actions">
          <div className="feedback-status-btn-group">
            <span className="feedback-btn-group-label">Update status:</span>
            {normalizedStatus !== "in_progress" && (
              <button
                type="button"
                className="feedback-action-btn btn-in-progress"
                onClick={() => handleSetStatus("in_progress")}
                disabled={updating}
              >
                Mark as In Progress
              </button>
            )}
            {normalizedStatus !== "resolved" && (
              <button
                type="button"
                className="feedback-action-btn btn-resolved"
                onClick={() => handleSetStatus("resolved")}
                disabled={updating}
              >
                Mark as Resolved
              </button>
            )}
            {normalizedStatus !== "new" && (
              <button
                type="button"
                className="feedback-action-btn btn-reopen"
                onClick={() => handleSetStatus("new")}
                disabled={updating}
              >
                Reopen (Mark as New)
              </button>
            )}
          </div>

          <div className="feedback-delete-wrapper">
            {!confirmDelete ? (
              <button
                type="button"
                className="account-delete-button"
                onClick={() => setConfirmDelete(true)}
                disabled={updating}
              >
                Delete ticket
              </button>
            ) : (
              <div className="feedback-confirm-delete-box">
                <span>Delete permanently?</span>
                <button
                  type="button"
                  className="confirm-danger"
                  onClick={handleDelete}
                  disabled={updating}
                >
                  {updating ? "Deleting…" : "Yes, delete"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={updating}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

