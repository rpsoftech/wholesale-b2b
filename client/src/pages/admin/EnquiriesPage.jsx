import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  MessageSquareText,
  Building2,
  Clock,
  IndianRupee,
  Package,
  Quote,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "new", label: "New", count: 7 },
  { key: "pricing", label: "Pricing", count: 4 },
  { key: "sent", label: "Sent", count: 12 },
  { key: "closed", label: "Closed", count: 38 },
  { key: "all", label: "All", count: 61 },
];

const ENQUIRIES = [
  {
    id: "ENQ-2026-0142",
    retailer: "Maharani Jewels",
    contact: "Rohit Sharma",
    items: 4,
    skus: ["KS-RNG-001", "KS-NKL-014", "KS-ERR-027", "KS-BNG-009"],
    submitted: "2h ago",
    status: "new",
    remarks: "Need 5 pieces of size 14 for KS-RNG-001",
    totalGrossWt: "56.92g",
  },
  {
    id: "ENQ-2026-0141",
    retailer: "Sona Chandi Bhandar",
    contact: "Priya Mehta",
    items: 2,
    skus: ["KS-PND-031", "KS-RNG-042"],
    submitted: "5h ago",
    status: "pricing",
    remarks: "Rush order — Diwali stocking",
    totalGrossWt: "7.00g",
  },
  {
    id: "ENQ-2026-0140",
    retailer: "Royal Gold Palace",
    contact: "Suresh Patel",
    items: 6,
    skus: ["KS-RNG-001", "KS-NKL-014", "KS-ERR-027", "KS-BNG-009", "KS-PND-031", "KS-RNG-042"],
    submitted: "1 day ago",
    status: "sent",
    remarks: null,
    totalGrossWt: "84.30g",
  },
  {
    id: "ENQ-2026-0139",
    retailer: "Pearl & Co Jewellers",
    contact: "Anjali Iyer",
    items: 3,
    skus: ["KS-ERR-027", "KS-PND-031", "KS-RNG-042"],
    submitted: "2 days ago",
    status: "new",
    remarks: null,
    totalGrossWt: "16.00g",
  },
];

const STATUS_STYLES = {
  new: "border-blue-400 text-blue-600 bg-white",
  pricing: "border-amber-400 text-amber-600 bg-white",
  sent: "border-emerald-400 text-emerald-600 bg-white",
  closed: "border-slate-400 text-slate-500 bg-white",
};

const STATUS_LABELS = {
  new: "New",
  pricing: "Pricing",
  sent: "Quote Sent",
  closed: "Closed",
};

export default function EnquiriesPage() {
  const [tab, setTab] = useState("new");
  const filtered = ENQUIRIES.filter((e) => tab === "all" || e.status === tab);

  return (
    <div>
      <PageHeader
        title="Enquiries"
        subtitle="Retailer baskets submitted for offline pricing."
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="New today" value="3" tone="blue" />
        <Kpi label="Awaiting pricing" value="4" tone="amber" />
        <Kpi label="Avg response" value="6h" tone="slate" />
        <Kpi label="Conversion" value="62%" tone="emerald" />
      </div>

      {/* Tabs + search + filter */}
      <div className="flex flex-col gap-3 mb-6 lg:flex-row lg:items-center">
        <div className="admin-card rounded-2xl p-1 flex overflow-x-auto no-scrollbar flex-1 min-w-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                tab === t.key
                  ? "admin-active text-slate-800"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                  tab === t.key
                    ? "bg-blue-500 text-white"
                    : "bg-white/60 text-slate-500"
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Search…"
              className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            className="admin-glass flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80"
            title="Filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((e) => (
          <EnquiryCard key={e.id} enquiry={e} />
        ))}

        {filtered.length === 0 && (
          <div className="admin-card rounded-2xl py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <Package className="h-6 w-6" />
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-800">
              Nothing here yet
            </div>
            <div className="text-xs text-slate-500">
              Try a different tab or clear filters.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EnquiryCard({ enquiry: e }) {
  const visibleSkus = e.skus.slice(0, 3);
  const restCount = e.skus.length - visibleSkus.length;

  return (
    <div className="admin-card rounded-2xl p-5 sm:p-6 hover:bg-white/55 transition group">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Left: identity */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <MessageSquareText className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-semibold text-slate-500">
                {e.id}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[e.status]}`}
              >
                {STATUS_LABELS[e.status]}
              </span>
            </div>

            <div className="mt-1 text-base font-semibold text-slate-800 truncate flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
              {e.retailer}
            </div>

            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
              <span>{e.contact}</span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {e.submitted}
              </span>
            </div>
          </div>
        </div>

        {/* Middle: summary */}
        <div className="flex items-center gap-6 sm:gap-8 lg:px-6 lg:border-l lg:border-r lg:border-white/60">
          <Summary label="Items" value={e.items} />
          <Summary label="Gross Wt" value={e.totalGrossWt} />
        </div>

        {/* Right: action */}
        <div className="flex items-center gap-2 lg:w-44 lg:justify-end">
          <button className="admin-glass flex-1 lg:flex-initial rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
            View
          </button>
          {e.status !== "closed" && (
            <button className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 py-2.5 text-sm font-medium text-white">
              <IndianRupee className="h-3.5 w-3.5" />
              {e.status === "sent" ? "View Quote" : "Quote"}
            </button>
          )}
        </div>
      </div>

      {/* Footer: SKUs + remarks (only if present, separated for clarity) */}
      {(e.remarks || e.skus.length > 0) && (
        <div className="mt-5 pt-4 border-t border-white/60 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          {e.skus.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                SKUs
              </span>
              {visibleSkus.map((sku) => (
                <span
                  key={sku}
                  className="rounded-md bg-white/60 px-2 py-0.5 text-[11px] font-mono text-slate-600 ring-1 ring-white"
                >
                  {sku}
                </span>
              ))}
              {restCount > 0 && (
                <span className="text-[11px] text-slate-500">
                  +{restCount} more
                </span>
              )}
            </div>
          )}

          {e.remarks && (
            <div className="flex items-start gap-1.5 text-xs text-slate-600 italic sm:max-w-sm">
              <Quote className="h-3 w-3 mt-0.5 shrink-0 text-slate-400" />
              <span className="line-clamp-1">{e.remarks}</span>
            </div>
          )}

          <ArrowRight className="hidden lg:block h-4 w-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition shrink-0" />
        </div>
      )}
    </div>
  );
}

function Summary({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="text-base font-semibold text-slate-800 mt-0.5">
        {value}
      </div>
    </div>
  );
}

function Kpi({ label, value, tone }) {
  const toneMap = {
    blue: "text-blue-600",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    slate: "text-slate-800",
  };
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </div>
      <div className={`mt-2 text-2xl sm:text-3xl font-semibold ${toneMap[tone]}`}>
        {value}
      </div>
    </div>
  );
}
