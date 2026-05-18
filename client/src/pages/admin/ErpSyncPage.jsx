import { useState } from "react";
import {
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Database,
  Package,
  Hammer,
  Activity,
  Search,
  Filter,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "dashboard", label: "Dashboard", icon: Activity },
  { key: "stock", label: "Stock Status", icon: Package },
  { key: "logs", label: "Sync Logs", icon: Database },
];

const ENTITIES = [
  { name: "Products", last: "2 min ago", count: "2,184", status: "ok", changed: 14 },
  { name: "Variants", last: "2 min ago", count: "6,420", status: "ok", changed: 38 },
  { name: "Stock", last: "2 min ago", count: "1,962", status: "warn", changed: 0 },
  { name: "Rates", last: "12 min ago", count: "3", status: "ok", changed: 1 },
];

const STOCK = [
  { sku: "KS-RNG-001", name: "Solitaire Halo Ring", ready: 12, mto: 0, low: false },
  { sku: "KS-NKL-014", name: "Layered Pearl Choker", ready: 3, mto: 0, low: true },
  { sku: "KS-ERR-027", name: "Polki Jhumka", ready: 0, mto: 24, low: false },
  { sku: "KS-BNG-009", name: "Diamond Studded Kada", ready: 8, mto: 0, low: false },
  { sku: "KS-PND-031", name: "Sterling Silver Pendant", ready: 42, mto: 0, low: false },
  { sku: "KS-RNG-042", name: "Rose Gold Eternity Band", ready: 0, mto: 0, low: true },
];

const LOGS = [
  {
    time: "10:32 AM",
    entity: "Products",
    type: "success",
    message: "Imported 14 new SKUs",
    duration: "4.2s",
  },
  {
    time: "10:32 AM",
    entity: "Variants",
    type: "success",
    message: "Updated 38 variants",
    duration: "8.7s",
  },
  {
    time: "10:32 AM",
    entity: "Stock",
    type: "warning",
    message: "12 SKUs missing weight data — skipped",
    duration: "1.2s",
  },
  {
    time: "10:02 AM",
    entity: "Products",
    type: "error",
    message: "Connection timeout to ERP endpoint /products/changed",
    duration: "30.0s",
  },
  {
    time: "09:32 AM",
    entity: "Products",
    type: "success",
    message: "Imported 6 new SKUs",
    duration: "3.1s",
  },
];

const LOG_STYLES = {
  success: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100" },
  warning: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-100" },
  error: { icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
};

const STATUS_STYLES = {
  ok: { icon: CheckCircle2, color: "text-emerald-600" },
  warn: { icon: AlertTriangle, color: "text-amber-600" },
  err: { icon: XCircle, color: "text-red-600" },
};

export default function ErpSyncPage() {
  const [tab, setTab] = useState("dashboard");

  return (
    <div>
      <PageHeader
        title="ERP Sync Engine"
        subtitle="Health of the 15/30-minute import pipeline from jewelry software."
        actions={
          <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
            <RefreshCw className="h-4 w-4" /> Run Sync Now
          </button>
        }
      />

      {/* Top status */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <BigStat
          label="Sync Status"
          value="Healthy"
          tone="emerald"
          sub="All entities up-to-date"
        />
        <BigStat
          label="Last Sync"
          value="2 min ago"
          tone="slate"
          sub="Next at 10:50 AM"
        />
        <BigStat
          label="Failed (24h)"
          value="1"
          tone="red"
          sub="ERP endpoint timeout"
        />
        <BigStat
          label="Records Processed"
          value="48,210"
          tone="blue"
          sub="Last 24 hours"
        />
      </div>

      {/* Tabs */}
      <div className="admin-card rounded-2xl p-1.5 mb-5 flex overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              tab === t.key
                ? "admin-active text-slate-800"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "dashboard" && <DashboardTab />}
      {tab === "stock" && <StockTab />}
      {tab === "logs" && <LogsTab />}
    </div>
  );
}

function DashboardTab() {
  return (
    <div className="space-y-5">
      <div className="admin-card rounded-2xl">
        <div className="px-4 sm:px-6 pt-5 pb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Entities · Last Sync Status
          </h3>
        </div>
        <div className="hidden md:block">
          <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_120px] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
            <span>Entity</span>
            <span>Records</span>
            <span>Last Sync</span>
            <span>Changed</span>
            <span className="text-right">Status</span>
          </div>
          {ENTITIES.map((e) => {
            const S = STATUS_STYLES[e.status];
            return (
              <div
                key={e.name}
                className="grid grid-cols-[1.2fr_1fr_1fr_1fr_120px] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
              >
                <span className="text-sm font-semibold text-slate-800">{e.name}</span>
                <span className="text-sm text-slate-600 font-mono">{e.count}</span>
                <span className="text-sm text-slate-600 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {e.last}
                </span>
                <span className="text-sm text-slate-600">
                  {e.changed > 0 ? `+${e.changed}` : "—"}
                </span>
                <span className={`flex items-center justify-end gap-1.5 text-sm font-medium ${S.color}`}>
                  <S.icon className="h-4 w-4" />
                  {e.status === "ok" ? "Synced" : "Stale"}
                </span>
              </div>
            );
          })}
        </div>
        <div className="md:hidden">
          {ENTITIES.map((e) => {
            const S = STATUS_STYLES[e.status];
            return (
              <div
                key={e.name}
                className="flex items-center gap-3 px-4 py-3 border-b border-white/60 last:border-b-0"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 ${S.color}`}>
                  <S.icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-800">{e.name}</div>
                  <div className="text-xs text-slate-500">
                    {e.count} · {e.last} · {e.changed > 0 ? `+${e.changed}` : "no changes"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StockTab() {
  return (
    <div className="admin-card rounded-2xl">
      <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Stock Status — Ready vs Make-to-Order
        </h3>
        <button className="admin-glass flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700">
          <Filter className="h-3.5 w-3.5" /> Filter
        </button>
      </div>
      <div className="hidden md:block">
        <div className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
          <span>SKU</span>
          <span>Name</span>
          <span>Ready Stock</span>
          <span>MTO Lead</span>
          <span>Status</span>
        </div>
        {STOCK.map((s) => (
          <div
            key={s.sku}
            className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
          >
            <span className="text-sm font-mono text-slate-600">{s.sku}</span>
            <span className="text-sm font-semibold text-slate-800 truncate">{s.name}</span>
            <span
              className={`text-sm font-semibold ${
                s.ready === 0 ? "text-slate-400" : s.low ? "text-amber-600" : "text-emerald-600"
              }`}
            >
              {s.ready > 0 ? `${s.ready} pcs` : "—"}
            </span>
            <span className="text-sm text-slate-600">
              {s.mto > 0 ? (
                <span className="flex items-center gap-1">
                  <Hammer className="h-3.5 w-3.5" /> {s.mto} days
                </span>
              ) : (
                "—"
              )}
            </span>
            <span>
              {s.ready === 0 && s.mto === 0 ? (
                <span className="inline-flex items-center rounded-md border border-red-400 bg-white px-2 py-0.5 text-[10px] font-medium text-red-600">
                  Out of Stock
                </span>
              ) : s.low ? (
                <span className="inline-flex items-center rounded-md border border-amber-400 bg-white px-2 py-0.5 text-[10px] font-medium text-amber-600">
                  Low Stock
                </span>
              ) : s.ready > 0 ? (
                <span className="inline-flex items-center rounded-md border border-emerald-400 bg-white px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center rounded-md border border-blue-400 bg-white px-2 py-0.5 text-[10px] font-medium text-blue-600">
                  Made to Order
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {STOCK.map((s) => (
          <div
            key={s.sku}
            className="px-4 py-3 border-b border-white/60 last:border-b-0"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-800 truncate">
                  {s.name}
                </div>
                <div className="text-xs font-mono text-slate-500">{s.sku}</div>
              </div>
              {s.ready > 0 ? (
                <span
                  className={`text-sm font-semibold ${
                    s.low ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  {s.ready} pcs
                </span>
              ) : s.mto > 0 ? (
                <span className="text-sm font-semibold text-blue-600">
                  MTO {s.mto}d
                </span>
              ) : (
                <span className="text-sm font-semibold text-red-600">OOS</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogsTab() {
  return (
    <div className="admin-card rounded-2xl">
      <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Sync Logs
        </h3>
        <div className="relative w-48">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Filter…"
            className="admin-glass w-full rounded-lg py-1.5 pl-9 pr-3 text-xs text-slate-700 placeholder:text-slate-400 outline-none"
          />
        </div>
      </div>
      <div>
        {LOGS.map((l, i) => {
          const S = LOG_STYLES[l.type];
          return (
            <div
              key={i}
              className="flex items-start gap-3 px-4 sm:px-6 py-3 border-b border-white/60 last:border-b-0 hover:bg-white/40"
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${S.bg} ${S.color}`}
              >
                <S.icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-800">
                    {l.message}
                  </span>
                  <span className="text-[11px] text-slate-400 shrink-0 font-mono">
                    {l.duration}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                  <span>{l.time}</span>
                  <span>·</span>
                  <span className="font-medium">{l.entity}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BigStat({ label, value, tone, sub }) {
  const toneMap = {
    blue: "text-blue-600",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    red: "text-red-600",
    slate: "text-slate-800",
  };
  return (
    <div className="admin-card rounded-2xl p-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </div>
      <div className={`mt-2 text-xl sm:text-2xl font-semibold ${toneMap[tone]}`}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}
