import {
  ChevronRight,
  TrendingUp,
  TrendingDown,
  MessageSquareText,
  FileText,
  Store,
  IndianRupee,
  Package,
  Clock,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const RATES = [
  { karat: "24K", price: "7,842", change: "+0.38%", up: true },
  { karat: "22K", price: "7,185", change: "+0.42%", up: true },
  { karat: "18K", price: "5,881", change: "-0.12%", up: false },
];

const KPIS = [
  {
    label: "New Enquiries",
    value: "12",
    delta: "+24%",
    up: true,
    icon: MessageSquareText,
    sub: "Last 7 days",
  },
  {
    label: "Pending Quotations",
    value: "8",
    delta: "+2",
    up: true,
    icon: FileText,
    sub: "Awaiting reply",
  },
  {
    label: "Retailers · KYC",
    value: "3",
    delta: "Pending",
    up: false,
    icon: Store,
    sub: "Approval queue",
  },
  {
    label: "GMV · MTD",
    value: "₹38.2 L",
    delta: "+14.8%",
    up: true,
    icon: IndianRupee,
    sub: "vs last month",
  },
];

const ENQUIRIES = [
  {
    id: "ENQ-2104",
    retailer: "Aarya Jewels · Surat",
    product: "Plain Gold Chain · 22K · 16in",
    qty: "8 pcs",
    when: "12 min ago",
    priority: "High",
    initials: "AJ",
    color: "bg-amber-200",
  },
  {
    id: "ENQ-2103",
    retailer: "Nakshatra Bullion · Mumbai",
    product: "Bangle Set · 22K · 28g",
    qty: "12 pcs",
    when: "1 hr ago",
    priority: "Medium",
    initials: "NB",
    color: "bg-blue-200",
  },
  {
    id: "ENQ-2102",
    retailer: "Shree Saraf · Jaipur",
    product: "Mangalsutra · 22K",
    qty: "4 pcs",
    when: "3 hrs ago",
    priority: "Low",
    initials: "SS",
    color: "bg-rose-200",
  },
  {
    id: "ENQ-2101",
    retailer: "Royal Gold House · Delhi",
    product: "Coin · 24K · 10g",
    qty: "60 pcs",
    when: "Yesterday",
    priority: "Medium",
    initials: "RG",
    color: "bg-purple-200",
  },
];

const PRIORITY_STYLES = {
  Low: "border-emerald-400 text-emerald-600",
  Medium: "border-blue-400 text-blue-600",
  High: "border-red-400 text-red-600",
};

const TOP_SKUS = [
  { sku: "GC-22K-16-PL", name: "Plain Chain 16in", gmv: "₹4.8 L", share: 86 },
  { sku: "BS-22K-28G", name: "Bangle Set 28g", gmv: "₹3.6 L", share: 64 },
  { sku: "MS-22K-CL", name: "Mangalsutra Classic", gmv: "₹2.4 L", share: 42 },
  { sku: "CN-24K-10G", name: "Coin 10g", gmv: "₹1.9 L", share: 32 },
];

const KYC_QUEUE = [
  {
    name: "Vasavi Jewellers",
    city: "Hyderabad",
    submitted: "2 days ago",
    initials: "VJ",
    color: "bg-orange-200",
  },
  {
    name: "Anand Bullion",
    city: "Pune",
    submitted: "3 days ago",
    initials: "AB",
    color: "bg-amber-200",
  },
  {
    name: "Meera Ornaments",
    city: "Indore",
    submitted: "5 days ago",
    initials: "MO",
    color: "bg-rose-200",
  },
];

const TREND = [42, 38, 50, 46, 60, 58, 72, 68, 80, 76, 92, 88, 102, 110];

export default function AdminDashboard() {
  const { admin } = useAuth();
  const firstName = (admin?.name || "Admin").split(" ")[0];

  return (
    <div className="space-y-5">
      {/* Hero row — greeting + live gold rates */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="admin-card rounded-2xl p-5 sm:p-6 relative overflow-hidden lg:col-span-2">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
          <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl pointer-events-none" />

          <div className="flex items-start justify-between gap-4 relative">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Welcome back, {firstName}
              </div>
              <h2 className="marcellus text-xl sm:text-2xl text-slate-800 mt-1 leading-tight">
                Today on the floor
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-md">
                Fresh enquiries, pending quotations, and retailer approvals
                waiting on you.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button className="admin-active rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  New Quotation
                </button>
                <button className="admin-glass rounded-xl px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-white/80 flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Add Product
                </button>
                <button className="admin-glass rounded-xl px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-white/80 flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5" />
                  Invite Retailer
                </button>
              </div>
            </div>

            <div className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 text-white shadow-lg shadow-amber-500/20">
              <span className="marcellus text-xl">Au</span>
            </div>
          </div>
        </div>

        {/* Live gold rate card */}
        <div className="admin-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 relative">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Live · Gold Rates
              </span>
            </div>
            <button className="text-slate-400 hover:text-amber-700">
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {RATES.map((r) => (
              <div
                key={r.karat}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400 w-10">
                  {r.karat}
                </span>
                <span className="marcellus text-lg text-slate-800 flex-1">
                  ₹{r.price}
                  <span className="text-xs text-slate-400 ml-1">/g</span>
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    r.up
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {r.up ? (
                    <TrendingUp className="h-2.5 w-2.5" />
                  ) : (
                    <TrendingDown className="h-2.5 w-2.5" />
                  )}
                  {r.change}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-1 text-[10px] text-slate-400 border-t border-white/60 pt-2">
            <Clock className="h-3 w-3" />
            Updated 12 min ago · MCX
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {KPIS.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      {/* Enquiries + sales trend */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="admin-card rounded-2xl lg:col-span-2">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Latest Enquiries
            </h3>
            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
              View all <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Desktop */}
          <div className="hidden md:block">
            <div className="grid grid-cols-[1.6fr_1.8fr_0.8fr_0.9fr_0.7fr] gap-4 px-6 py-2.5 text-xs font-medium text-slate-400">
              <span>Retailer</span>
              <span>Product</span>
              <span>Qty</span>
              <span>Submitted</span>
              <span className="text-right">Priority</span>
            </div>
            <div className="border-t border-white/60">
              {ENQUIRIES.map((e) => (
                <div
                  key={e.id}
                  className="grid grid-cols-[1.6fr_1.8fr_0.8fr_0.9fr_0.7fr] items-center gap-4 border-b border-white/60 px-6 py-3.5 last:border-b-0 hover:bg-white/40 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-slate-700 ${e.color}`}
                    >
                      {e.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">
                        {e.retailer}
                      </div>
                      <div className="text-[11px] text-slate-400">{e.id}</div>
                    </div>
                  </div>
                  <span className="text-sm text-slate-600 truncate">
                    {e.product}
                  </span>
                  <span className="text-sm font-medium text-slate-700">
                    {e.qty}
                  </span>
                  <span className="text-sm text-slate-500">{e.when}</span>
                  <span className="flex justify-end">
                    <span
                      className={`inline-flex items-center rounded-md border bg-white px-2.5 py-1 text-xs font-medium ${PRIORITY_STYLES[e.priority]}`}
                    >
                      {e.priority}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile */}
          <div className="md:hidden border-t border-white/60">
            {ENQUIRIES.map((e) => (
              <div
                key={e.id}
                className="border-b border-white/60 px-4 py-3.5 last:border-b-0"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-slate-700 ${e.color}`}
                  >
                    {e.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-800 truncate">
                        {e.retailer}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border bg-white px-2 py-0.5 text-[10px] font-medium shrink-0 ${PRIORITY_STYLES[e.priority]}`}
                      >
                        {e.priority}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5 truncate">
                      {e.product}
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{e.qty}</span>
                      <span>·</span>
                      <span>{e.when}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales trend */}
        <div className="admin-card rounded-2xl">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              GMV · 14 Days
            </h3>
            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
              Report <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="px-4 sm:px-6 pb-5">
            <div className="flex items-end justify-between gap-1">
              <div>
                <div className="marcellus text-3xl text-slate-800">₹38.2 L</div>
                <div className="mt-1 flex items-center gap-1 text-xs">
                  <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
                    <TrendingUp className="h-3 w-3" />
                    +14.8%
                  </span>
                  <span className="text-slate-400">vs prev period</span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Sparkline values={TREND} />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center border-t border-white/60 pt-3">
              <Mini label="Orders" value="64" />
              <Mini label="Avg. Order" value="₹59.7k" />
              <Mini label="Retailers" value="22" />
            </div>
          </div>
        </div>
      </div>

      {/* Top SKUs + KYC queue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="admin-card rounded-2xl">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Top SKUs · MTD
            </h3>
            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
              Full report <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="px-4 sm:px-6 pb-5 space-y-3">
            {TOP_SKUS.map((s) => (
              <div key={s.sku} className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-200">
                  <Package className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800 truncate">
                      {s.name}
                    </span>
                    <span className="text-sm font-semibold text-slate-700 shrink-0">
                      {s.gmv}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400">
                      {s.sku}
                    </span>
                    <div className="flex-1 h-1 rounded-full bg-white/60 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-600"
                        style={{ width: `${s.share}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card rounded-2xl">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Retailer KYC Queue
            </h3>
            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
              Review all <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="px-4 sm:px-6 pb-5">
            {KYC_QUEUE.map((k, i) => (
              <div
                key={k.name}
                className={`flex items-center gap-3 py-3 ${
                  i !== KYC_QUEUE.length - 1 ? "border-b border-white/60" : ""
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-slate-700 ${k.color}`}
                >
                  {k.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-800 truncate">
                    {k.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {k.city} · Submitted {k.submitted}
                  </div>
                </div>
                <button className="admin-glass rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-white/80 flex items-center gap-1">
                  Review
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, delta, up, icon: Icon, sub }) {
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
      <div className="flex items-center justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-200">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </div>
        <span
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
            up ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
          }`}
        >
          {up ? (
            <TrendingUp className="h-2.5 w-2.5" />
          ) : (
            <Clock className="h-2.5 w-2.5" />
          )}
          {delta}
        </span>
      </div>
      <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </div>
      <div className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-800">
        {value}
      </div>
      <div className="mt-1 text-[11px] text-slate-500">{sub}</div>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div>
      <div className="text-sm font-semibold text-slate-800">{value}</div>
      <div className="mt-0.5 text-[10px] uppercase tracking-[0.15em] text-slate-400">
        {label}
      </div>
    </div>
  );
}

function Sparkline({ values }) {
  const w = 280;
  const h = 70;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const step = w / (values.length - 1);
  const points = values
    .map((v, i) => {
      const x = i * step;
      const y = h - ((v - min) / range) * (h - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
  const areaPath = `M0,${h} L${points.split(" ").join(" L")} L${w},${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-16" preserveAspectRatio="none">
      <defs>
        <linearGradient id="gmvFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gmvStroke" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d4a017" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#gmvFill)" />
      <polyline
        points={points}
        fill="none"
        stroke="url(#gmvStroke)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
