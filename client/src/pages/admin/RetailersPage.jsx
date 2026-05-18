import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Plus,
  CheckCircle2,
  XCircle,
  Eye,
  Building2,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  Package,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "pending", label: "Pending", count: 3 },
  { key: "active", label: "Active", count: 42 },
  { key: "rejected", label: "Rejected", count: 5 },
  { key: "all", label: "All", count: 50 },
];

const RETAILERS = [
  {
    id: 1,
    business: "Maharani Jewels",
    gst: "27AABCM1234D1Z5",
    contact: "Rohit Sharma",
    phone: "+91 98200 11111",
    city: "Mumbai",
    requested: "2 days ago",
    status: "pending",
  },
  {
    id: 2,
    business: "Sona Chandi Bhandar",
    gst: "07AADCS9876F1Z2",
    contact: "Priya Mehta",
    phone: "+91 99100 22222",
    city: "Delhi",
    requested: "3 days ago",
    status: "pending",
  },
  {
    id: 3,
    business: "Royal Gold Palace",
    gst: "29AAACR4567G1Z9",
    contact: "Suresh Patel",
    phone: "+91 90000 33333",
    city: "Bengaluru",
    requested: "5 days ago",
    status: "pending",
  },
  {
    id: 4,
    business: "Pearl & Co Jewellers",
    gst: "33AAFCP1122H1Z3",
    contact: "Anjali Iyer",
    phone: "+91 99876 44444",
    city: "Chennai",
    requested: "12 days ago",
    status: "active",
  },
];

const STATUS_STYLES = {
  pending: "border-amber-400 text-amber-600 bg-white",
  active: "border-emerald-400 text-emerald-600 bg-white",
  rejected: "border-red-400 text-red-600 bg-white",
};

const STATUS_LABEL = {
  pending: "Pending",
  active: "Active",
  rejected: "Rejected",
};

export default function RetailersPage() {
  const [tab, setTab] = useState("pending");
  const filtered = RETAILERS.filter((r) => tab === "all" || r.status === tab);

  return (
    <div>
      <PageHeader
        title="Retailers"
        subtitle="Approval guard — only verified retailers can browse products."
        actions={
          <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
            <Plus className="h-4 w-4" /> Invite Retailer
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="Pending approval" value="3" tone="amber" />
        <Kpi label="Active" value="42" tone="emerald" />
        <Kpi label="Cities covered" value="18" tone="blue" />
        <Kpi label="Avg KYC time" value="2.4d" tone="slate" />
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
              placeholder="Search business or GST…"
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
        {filtered.map((r) => (
          <RetailerCard key={r.id} retailer={r} />
        ))}

        {filtered.length === 0 && (
          <div className="admin-card rounded-2xl py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <Package className="h-6 w-6" />
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-800">
              No retailers here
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

function RetailerCard({ retailer: r }) {
  const isPending = r.status === "pending";

  return (
    <div className="admin-card rounded-2xl p-5 sm:p-6 hover:bg-white/55 transition group">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Identity */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Building2 className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-semibold text-slate-800 truncate">
                {r.business}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[r.status]}`}
              >
                {STATUS_LABEL[r.status]}
              </span>
            </div>

            <div className="mt-1 font-mono text-xs text-slate-500">{r.gst}</div>

            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {r.contact}
              </span>
              <span className="text-slate-300">·</span>
              <span>{r.phone}</span>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="flex items-center gap-6 sm:gap-8 lg:px-6 lg:border-l lg:border-r lg:border-white/60">
          <Summary label="City" value={r.city} icon={MapPin} />
          <Summary label="Requested" value={r.requested} icon={Clock} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 lg:w-auto lg:justify-end">
          {isPending ? (
            <>
              <button
                title="View"
                className="admin-glass flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white">
                <CheckCircle2 className="h-4 w-4" />
                Approve
              </button>
              <button className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-red-500 hover:bg-red-600 px-4 py-2.5 text-sm font-medium text-white">
                <XCircle className="h-4 w-4" />
                Reject
              </button>
            </>
          ) : (
            <button className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 rounded-xl admin-glass px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <Eye className="h-4 w-4" />
              View Profile
            </button>
          )}
        </div>

        <ArrowRight className="hidden lg:block h-4 w-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition shrink-0" />
      </div>
    </div>
  );
}

function Summary({ label, value, icon: Icon }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className="text-sm font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
        {Icon && <Icon className="h-3.5 w-3.5 text-slate-400" />}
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
