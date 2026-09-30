import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  MessageSquareText,
  Store,
  Package,
  ArrowUpRight,
  RefreshCw,
  ImageOff,
  Images,
  FolderTree,
  Database,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  // PlugZap, // used by the (disabled) Live Rates card
  Clock,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { adminProductApi } from "../../api/adminProduct";
import { erpSyncApi } from "../../api/erpSync";
import { adminEnquiryApi } from "../../api/adminEnquiry";
import { adminRetailerApi } from "../../api/adminRetailer";

const ENQ_STATUS_ORDER = [
  "PENDING",
  "IN_REVIEW",
  "CONTACTED",
  "QUOTED",
  "NEGOTIATING",
  "CONFIRMED",
  "CLOSED",
  "CANCELLED",
  "REJECTED",
];

const ENQ_STATUS_STYLES = {
  PENDING: "border-gold-bright text-gold",
  IN_REVIEW: "border-gold-bright text-gold",
  CONTACTED: "border-gold-bright text-gold",
  QUOTED: "border-gold-bright text-gold",
  NEGOTIATING: "border-gold-bright text-gold",
  CONFIRMED: "border-emerald-400 text-emerald-600",
  CLOSED: "border-line text-muted-ink",
  CANCELLED: "border-line text-muted-ink",
  REJECTED: "border-red-400 text-red-600",
};

const SYNC_STYLES = {
  SUCCESS: "border-emerald-400 text-emerald-600",
  PARTIAL: "border-gold-bright text-gold",
  RUNNING: "border-gold-bright text-gold",
  FAILED: "border-red-400 text-red-600",
};

const AVATAR_COLORS = ["bg-gold-pale", "bg-rose-200", "bg-purple-200", "bg-orange-200"];

function label(s) {
  return String(s || "")
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function num(n) {
  return typeof n === "number" ? n.toLocaleString("en-IN") : "—";
}

function rel(value) {
  if (!value) return "—";
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return days === 1 ? "Yesterday" : `${days} days ago`;
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "—"
  );
}

function colorFor(id = "") {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

/** Settle a promise into { data } | { error } so one failed card never blanks the page. */
const settle = (p) =>
  p.then(
    (data) => ({ data }),
    (e) => ({ error: e?.message || "Failed to load" }),
  );

export default function AdminDashboard() {
  const { admin } = useAuth();
  const firstName = (admin?.name || "Admin").split(" ")[0];
  const [state, setState] = useState(null); // { stats, sync, enqStats, enqList, pending, categories }
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    const [stats, sync, enqStats, enqList, pending, categories] = await Promise.all([
      settle(adminProductApi.stats()),
      settle(erpSyncApi.status()),
      settle(adminEnquiryApi.stats()),
      settle(adminEnquiryApi.list({ page: 1, limit: 5 })),
      settle(adminRetailerApi.list({ page: 1, limit: 4, status: "PENDING" }).then((r) => r?.data)),
      settle(adminProductApi.categories()),
    ]);
    setState({ stats, sync, enqStats, enqList, pending, categories });
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loading = state === null;
  const stats = state?.stats?.data;
  const sync = state?.sync?.data;
  const enq = state?.enqStats?.data;
  const pendingTotal = state?.pending?.data?.total;

  const kpis = [
    {
      label: "Awaiting pricing",
      value: enq ? num(enq.awaitingPricing) : null,
      error: state?.enqStats?.error,
      icon: MessageSquareText,
      sub: enq ? `${num(enq.newToday)} new today · ${num(enq.total)} total` : "",
      to: "/admin/enquiries",
    },
    {
      label: "Retailers · KYC",
      value: typeof pendingTotal === "number" ? num(pendingTotal) : null,
      error: state?.pending?.error,
      icon: Store,
      sub: "Pending approval",
      to: "/admin/retailers",
    },
    {
      label: "Products live",
      value: stats ? num(stats.active) : null,
      error: state?.stats?.error,
      icon: Package,
      sub: stats ? `${num(stats.total)} total · ${num(stats.hidden)} hidden · ${num(stats.erp)} from ERP` : "",
      to: "/admin/products",
    },
    {
      label: "Without images",
      value: stats ? num(stats.withoutImages) : null,
      error: state?.stats?.error,
      icon: ImageOff,
      sub: "Upload in Media Gallery",
      to: "/admin/media",
      alert: stats?.withoutImages > 0,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Hero row — greeting + rate feed status */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="admin-card rounded-xl p-5 sm:p-6 relative overflow-hidden lg:col-span-3">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />
          <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-gold-pale/30 blur-3xl pointer-events-none" />

          <div className="flex items-start justify-between gap-4 relative">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                Welcome back, {firstName}
              </div>
              <h2 className="marcellus text-xl sm:text-2xl text-ink mt-1 leading-tight">
                Today on the floor
              </h2>
              <p className="text-sm text-muted-ink mt-2 max-w-md">
                Enquiries awaiting pricing, retailer approvals and catalogue
                gaps — all from live data.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  to="/admin/enquiries"
                  className="admin-active rounded-xl px-3.5 py-2 text-xs font-medium text-ink flex items-center gap-1.5"
                >
                  <MessageSquareText className="h-3.5 w-3.5" />
                  Enquiries
                </Link>
                <Link
                  to="/admin/products"
                  className="admin-glass rounded-xl px-3.5 py-2 text-xs font-medium text-ink/80 hover:bg-ivory flex items-center gap-1.5"
                >
                  <Package className="h-3.5 w-3.5" />
                  Products
                </Link>
                <Link
                  to="/admin/media"
                  className="admin-glass rounded-xl px-3.5 py-2 text-xs font-medium text-ink/80 hover:bg-ivory flex items-center gap-1.5"
                >
                  <Images className="h-3.5 w-3.5" />
                  Upload images
                </Link>
                <Link
                  to="/admin/retailers"
                  className="admin-glass rounded-xl px-3.5 py-2 text-xs font-medium text-ink/80 hover:bg-ivory flex items-center gap-1.5"
                >
                  <Store className="h-3.5 w-3.5" />
                  Retailers
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={load}
              disabled={refreshing}
              title="Refresh dashboard"
              className="admin-glass hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink/80 hover:bg-ivory disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Live Rates module is switched off (no rate feed yet). Restore this
            card together with the /admin/rates route in App.jsx.
            {/ * Rate feed — honest state: there is no live rate source yet * /}
            <div className="admin-card rounded-xl p-5 relative overflow-hidden flex flex-col">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />
            <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-muted-ink/40" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink">
            Gold Rates
            </span>
            </div>
            <div className="mt-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
            <PlugZap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
            <div className="text-sm font-semibold text-ink">
            Rate feed not connected
            </div>
            <p className="mt-1 text-xs text-muted-ink">
            No live gold-rate source is configured, so no prices are shown
            here.
            </p>
            </div>
            </div>
            <Link
            to="/admin/rates"
            className="mt-auto pt-4 flex items-center gap-1 text-sm font-medium text-gold hover:underline"
            >
            Open Live Rates <ChevronRight className="h-4 w-4" />
            </Link>
            </div>
        */}
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} loading={loading} />
        ))}
      </div>

      {/* Latest enquiries + pipeline */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="admin-card rounded-xl lg:col-span-2">
          <CardHead title="Latest Enquiries" to="/admin/enquiries" linkLabel="View all" />
          <LatestEnquiries loading={loading} result={state?.enqList} />
        </div>

        <div className="admin-card rounded-xl">
          <CardHead title="Enquiry Pipeline" to="/admin/enquiries" linkLabel="Open" />
          <div className="px-4 sm:px-6 pb-5">
            {loading ? (
              <CardLoading />
            ) : state.enqStats.error ? (
              <CardError message={state.enqStats.error} />
            ) : (
              <Pipeline stats={enq} />
            )}
          </div>
        </div>
      </div>

      {/* Catalogue by category + ERP sync + KYC queue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="admin-card rounded-xl">
          <CardHead title="Catalogue by Category" to="/admin/categories" linkLabel="Manage" />
          <div className="px-4 sm:px-6 pb-5">
            {loading ? (
              <CardLoading />
            ) : state.categories.error ? (
              <CardError message={state.categories.error} />
            ) : (
              <CategoryBars rows={state.categories.data || []} />
            )}
          </div>
        </div>

        <div className="admin-card rounded-xl">
          <CardHead title="ERP Sync" to="/admin/erp-sync" linkLabel="Details" />
          <div className="px-4 sm:px-6 pb-5">
            {loading ? (
              <CardLoading />
            ) : state.sync.error ? (
              <CardError message={state.sync.error} />
            ) : (
              <SyncSummary sync={sync} />
            )}
          </div>
        </div>

        <div className="admin-card rounded-xl">
          <CardHead title="Retailer KYC Queue" to="/admin/retailers" linkLabel="Review all" />
          <div className="px-4 sm:px-6 pb-5">
            {loading ? (
              <CardLoading />
            ) : state.pending.error ? (
              <CardError message={state.pending.error} />
            ) : (
              <KycQueue rows={state.pending.data?.data || []} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CardHead({ title, to, linkLabel }) {
  return (
    <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
        {title}
      </h3>
      {to && (
        <Link
          to={to}
          className="flex items-center gap-1 text-sm font-medium text-muted-ink hover:text-gold"
        >
          {linkLabel} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function CardLoading() {
  return (
    <div className="py-8 flex items-center justify-center gap-2 text-sm text-muted-ink">
      <Loader2 className="h-4 w-4 animate-spin text-gold" /> Loading…
    </div>
  );
}

function CardError({ message }) {
  return (
    <div className="py-8 flex flex-col items-center justify-center gap-1 text-center text-sm text-red-600">
      <AlertTriangle className="h-5 w-5" />
      {message}
    </div>
  );
}

function CardEmpty({ children }) {
  return <div className="py-8 text-center text-sm text-muted-ink">{children}</div>;
}

function KpiCard({ label: l, value, error, icon: Icon, sub, to, alert, loading }) {
  return (
    <Link
      to={to}
      className="admin-card rounded-xl p-4 sm:p-5 relative overflow-hidden block hover:bg-ivory/60 transition"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/50 to-transparent" />
      <div className="flex items-center justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            alert ? "bg-red-50 text-red-600" : "bg-champagne text-gold"
          }`}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </div>
        <ArrowUpRight className="h-4 w-4 text-muted-ink/50" />
      </div>
      <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
        {l}
      </div>
      <div className="mt-1 text-2xl sm:text-3xl font-semibold text-ink">
        {loading ? (
          <Loader2 className="h-6 w-6 animate-spin text-gold/60" />
        ) : error ? (
          <span className="text-base font-medium text-red-600">Unavailable</span>
        ) : (
          value ?? "—"
        )}
      </div>
      <div className="mt-1 text-[11px] text-muted-ink truncate">
        {error || sub}
      </div>
    </Link>
  );
}

function LatestEnquiries({ loading, result }) {
  if (loading) return <CardLoading />;
  if (result?.error) return <CardError message={result.error} />;
  const rows = result?.data?.data || [];
  if (!rows.length) return <CardEmpty>No enquiries yet.</CardEmpty>;

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[1.7fr_1fr_0.8fr_0.9fr_0.9fr] gap-4 px-6 py-2.5 text-xs font-medium text-muted-ink/70">
          <span>Retailer</span>
          <span>Items</span>
          <span>Gross wt</span>
          <span>Submitted</span>
          <span className="text-right">Status</span>
        </div>
        <div className="border-t border-line">
          {rows.map((e) => {
            const who = e.retailer?.businessName || e.retailer?.name || "Retailer";
            return (
              <Link
                key={e.id}
                to="/admin/enquiries"
                className="grid grid-cols-[1.7fr_1fr_0.8fr_0.9fr_0.9fr] items-center gap-4 border-b border-line px-6 py-3.5 last:border-b-0 hover:bg-ivory transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-ink/80 ${colorFor(e.retailer?.id)}`}
                  >
                    {initials(who)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink truncate">{who}</div>
                    <div className="text-[11px] text-muted-ink/70">{e.enquiryNumber}</div>
                  </div>
                </div>
                <span className="text-sm text-muted-ink">
                  {num(e.itemCount)} item{e.itemCount === 1 ? "" : "s"}
                </span>
                <span className="text-sm font-medium text-ink/80">
                  {typeof e.totalGrossWeight === "number" ? `${e.totalGrossWeight.toFixed(2)} g` : "—"}
                </span>
                <span className="text-sm text-muted-ink">{rel(e.createdAt)}</span>
                <span className="flex justify-end">
                  <StatusPill status={e.status} />
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile */}
      <div className="md:hidden border-t border-line">
        {rows.map((e) => {
          const who = e.retailer?.businessName || e.retailer?.name || "Retailer";
          return (
            <Link
              key={e.id}
              to="/admin/enquiries"
              className="block border-b border-line px-4 py-3.5 last:border-b-0"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-ink/80 ${colorFor(e.retailer?.id)}`}
                >
                  {initials(who)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink truncate">{who}</span>
                    <StatusPill status={e.status} />
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-ink/70">
                    <span>{e.enquiryNumber}</span>
                    <span>·</span>
                    <span>{num(e.itemCount)} items</span>
                    <span>·</span>
                    <span>{rel(e.createdAt)}</span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}

function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border bg-white px-2 py-0.5 text-[10px] font-medium shrink-0 ${
        ENQ_STATUS_STYLES[status] || "border-line text-muted-ink"
      }`}
    >
      {label(status)}
    </span>
  );
}

function Bar({ value, max }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex-1 h-1.5 rounded-full bg-ivory overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-gold-bright to-gold"
        style={{ width: `${value > 0 ? pct : 0}%` }}
      />
    </div>
  );
}

function Pipeline({ stats }) {
  const counts = stats?.statusCounts || {};
  const entries = ENQ_STATUS_ORDER.filter((s) => counts[s] > 0).map((s) => [s, counts[s]]);
  // Include any status the server returns that we don't know about yet.
  Object.keys(counts).forEach((s) => {
    if (!ENQ_STATUS_ORDER.includes(s) && counts[s] > 0) entries.push([s, counts[s]]);
  });
  if (!entries.length) return <CardEmpty>No enquiries yet.</CardEmpty>;
  const max = Math.max(...entries.map(([, n]) => n));

  return (
    <div>
      <div className="marcellus text-3xl text-ink">{num(stats.total)}</div>
      <div className="mt-0.5 text-xs text-muted-ink">enquiries in total</div>
      <div className="mt-4 space-y-2.5">
        {entries.map(([s, n]) => (
          <div key={s} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs text-ink/80 truncate">{label(s)}</span>
            <Bar value={n} max={max} />
            <span className="w-8 shrink-0 text-right text-xs font-semibold text-ink">{num(n)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryBars({ rows }) {
  const list = [...rows]
    .filter((c) => c.productCount > 0)
    .sort((a, b) => b.productCount - a.productCount);
  if (!list.length) return <CardEmpty>No products filed under categories yet.</CardEmpty>;
  const max = list[0].productCount;
  const shown = list.slice(0, 7);

  return (
    <div className="space-y-2.5">
      {shown.map((c) => (
        <Link
          key={c.id}
          to={`/admin/products?category=${encodeURIComponent(c.slug)}`}
          className="flex items-center gap-3 group"
        >
          <FolderTree className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span className="w-24 shrink-0 text-xs text-ink/80 truncate group-hover:text-gold">
            {c.name}
          </span>
          <Bar value={c.productCount} max={max} />
          <span className="w-10 shrink-0 text-right text-xs font-semibold text-ink">
            {num(c.productCount)}
          </span>
        </Link>
      ))}
      {list.length > shown.length && (
        <div className="pt-1 text-[11px] text-muted-ink">
          + {list.length - shown.length} more categories
        </div>
      )}
    </div>
  );
}

function SyncSummary({ sync }) {
  if (!sync) return <CardEmpty>No sync information.</CardEmpty>;
  const last = sync.lastProduct;
  const c = sync.counts || {};

  return (
    <div>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
          {sync.running ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : last?.status === "FAILED" ? (
            <AlertTriangle className="h-5 w-5" />
          ) : sync.lastSuccessfulAt ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <Database className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-ink">
            {sync.running
              ? `Sync running (${sync.running.scope})`
              : sync.lastSuccessfulAt
                ? `Last successful ${rel(sync.lastSuccessfulAt)}`
                : "Never synced"}
          </div>
          {last && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-ink">
              <span
                className={`rounded-md border bg-white px-1.5 py-0.5 text-[10px] font-medium ${SYNC_STYLES[last.status] || "border-line text-muted-ink"}`}
              >
                {label(last.status)}
              </span>
              <span>
                Products · {label(last.trigger)} · {rel(last.startedAt)}
              </span>
            </div>
          )}
          {sync.cron?.enabled && (
            <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-ink/80">
              <Clock className="h-3 w-3" /> Auto-sync every 30 min
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <MiniStat label="ERP products" value={num(c.erpProducts)} />
        <MiniStat label="Visible" value={num(c.erpVisible)} />
        <MiniStat label="Hidden" value={num(c.erpHidden)} />
        <MiniStat label="No image" value={num(c.withoutImages)} alert={c.withoutImages > 0} />
      </div>

      {last && (
        <div className="mt-3 text-[11px] text-muted-ink">
          Last run: {num(last.createdCount)} created · {num(last.updatedCount)} updated ·{" "}
          {num(last.failedCount)} failed
        </div>
      )}
    </div>
  );
}

function MiniStat({ label: l, value, alert }) {
  return (
    <div className="admin-glass rounded-xl px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-ink/70">
        {l}
      </div>
      <div className={`mt-0.5 text-sm font-semibold ${alert ? "text-red-600" : "text-ink"}`}>
        {value}
      </div>
    </div>
  );
}

function KycQueue({ rows }) {
  if (!rows.length) return <CardEmpty>No retailers waiting for approval.</CardEmpty>;
  return (
    <div>
      {rows.map((r, i) => {
        const who = r.businessName || r.name || "Retailer";
        return (
          <div
            key={r.id}
            className={`flex items-center gap-3 py-3 ${i !== rows.length - 1 ? "border-b border-line" : ""}`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-ink/80 ${colorFor(r.id)}`}
            >
              {initials(who)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-ink truncate">{who}</div>
              <div className="text-xs text-muted-ink truncate">
                {[r.city, `Submitted ${rel(r.kycSubmittedAt || r.createdAt)}`]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
            <Link
              to={`/admin/retailers?review=${encodeURIComponent(r.id)}`}
              className="admin-glass rounded-lg px-3 py-1.5 text-xs font-medium text-ink/80 hover:bg-ivory flex items-center gap-1"
            >
              Review
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
