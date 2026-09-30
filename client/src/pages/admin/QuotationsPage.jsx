import { useState } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  FileText,
  Send,
  Download,
  Eye,
  Building2,
  Clock,
  Package,
  ArrowRight,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "draft", label: "Drafts", count: 3 },
  { key: "sent", label: "Sent", count: 9 },
  { key: "accepted", label: "Accepted", count: 14 },
  { key: "expired", label: "Expired", count: 5 },
  { key: "all", label: "All", count: 31 },
];

const QUOTES = [
  {
    id: "QT-2026-0058",
    retailer: "Maharani Jewels",
    items: 4,
    amount: 482000,
    rate: 7842,
    validity: "7 days",
    sent: "2h ago",
    status: "sent",
  },
  {
    id: "QT-2026-0057",
    retailer: "Royal Gold Palace",
    items: 2,
    amount: 196500,
    rate: 7842,
    validity: "3 days",
    sent: "1 day ago",
    status: "accepted",
  },
  {
    id: "QT-2026-0056",
    retailer: "Sona Chandi Bhandar",
    items: 6,
    amount: 824000,
    rate: 7820,
    validity: "—",
    sent: "—",
    status: "draft",
  },
  {
    id: "QT-2026-0051",
    retailer: "Pearl & Co Jewellers",
    items: 3,
    amount: 142000,
    rate: 7795,
    validity: "Expired",
    sent: "10 days ago",
    status: "expired",
  },
];

const STATUS_STYLES = {
  draft: "border-muted-ink/60 text-muted-ink bg-white",
  sent: "border-gold-bright text-gold bg-white",
  accepted: "border-emerald-400 text-emerald-600 bg-white",
  expired: "border-red-400 text-red-600 bg-white",
};

const STATUS_LABEL = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  expired: "Expired",
};

const inr = (n) =>
  n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function QuotationsPage() {
  const [tab, setTab] = useState("sent");
  const filtered = QUOTES.filter((q) => tab === "all" || q.status === tab);

  return (
    <div>
      <PageHeader
        title="Quotations"
        subtitle="Manual quotes built off current rates for offline negotiation."
        actions={
          <button className="admin-cta flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium">
            <Plus className="h-4 w-4" /> New Quotation
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="This month" value="31" tone="blue" />
        <Kpi label="Acceptance rate" value="64%" tone="emerald" />
        <Kpi label="Avg value" value={`₹${inr(382000)}`} tone="slate" />
        <Kpi label="Pending response" value="9" tone="amber" />
      </div>

      {/* Tabs + search + filter */}
      <div className="flex flex-col gap-3 mb-6 lg:flex-row lg:items-center">
        <div className="admin-card rounded-xl p-1 flex overflow-x-auto no-scrollbar flex-1 min-w-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                tab === t.key
                  ? "admin-active text-ink"
                  : "text-muted-ink hover:text-ink/80"
              }`}
            >
              {t.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                  tab === t.key
                    ? "bg-ink text-white"
                    : "bg-ivory text-muted-ink"
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
            <input
              placeholder="Search quote or retailer…"
              className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
            />
          </div>
          <button
            className="admin-glass flex h-10 w-10 items-center justify-center rounded-xl text-ink/80 hover:bg-white"
            title="Filters"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((q) => (
          <QuoteCard key={q.id} quote={q} />
        ))}

        {filtered.length === 0 && (
          <div className="admin-card rounded-xl py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-champagne text-gold">
              <Package className="h-6 w-6" />
            </div>
            <div className="mt-3 text-sm font-semibold text-ink">
              No quotations here
            </div>
            <div className="text-xs text-muted-ink">
              Try a different tab or clear filters.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuoteCard({ quote: q }) {
  return (
    <div className="admin-card rounded-xl p-5 sm:p-6 hover:bg-ivory transition group">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Identity */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
            <FileText className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-semibold text-muted-ink">
                {q.id}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[q.status]}`}
              >
                {STATUS_LABEL[q.status]}
              </span>
            </div>

            <div className="mt-1 text-base font-semibold text-ink truncate flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-muted-ink/70 shrink-0" />
              {q.retailer}
            </div>

            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-ink">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {q.sent}
              </span>
              {q.validity !== "—" && (
                <>
                  <span className="text-muted-ink/45">·</span>
                  <span
                    className={
                      q.status === "expired"
                        ? "text-red-500 font-medium"
                        : "text-muted-ink"
                    }
                  >
                    Valid {q.validity}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="flex items-center gap-6 sm:gap-8 lg:px-6 lg:border-l lg:border-r lg:border-line">
          <Summary label="Items" value={q.items} />
          <Summary label="Amount" value={`₹${inr(q.amount)}`} accent />
          <Summary label="Rate" value={`₹${inr(q.rate)}/g`} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 lg:w-44 lg:justify-end">
          <button
            title="Download"
            className="admin-glass flex h-10 w-10 items-center justify-center rounded-xl text-ink/80 hover:bg-white"
          >
            <Download className="h-4 w-4" />
          </button>
          {q.status === "draft" ? (
            <button className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 rounded-xl admin-cta px-4 py-2.5 text-sm font-medium text-white">
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          ) : (
            <button className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 rounded-xl admin-glass px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-white">
              <Eye className="h-4 w-4" />
              View
            </button>
          )}
        </div>

        <ArrowRight className="hidden lg:block h-4 w-4 text-muted-ink/45 group-hover:text-gold group-hover:translate-x-0.5 transition shrink-0" />
      </div>
    </div>
  );
}

function Summary({ label, value, accent }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-ink/70">
        {label}
      </div>
      <div
        className={`text-base font-semibold mt-0.5 ${
          accent ? "text-gold" : "text-ink"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function Kpi({ label, value, tone }) {
  const toneMap = {
    blue: "text-gold",
    emerald: "text-emerald-600",
    amber: "text-gold",
    slate: "text-ink",
  };
  return (
    <div className="admin-card rounded-xl p-4 sm:p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
        {label}
      </div>
      <div
        className={`mt-2 text-2xl sm:text-3xl font-semibold ${toneMap[tone]}`}
      >
        {value}
      </div>
    </div>
  );
}
