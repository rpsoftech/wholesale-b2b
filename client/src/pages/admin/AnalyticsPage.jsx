import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Download,
  Eye,
  MapPin,
  Award,
  Users,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const PERIODS = ["7D", "30D", "90D", "YTD"];

const TRENDING = [
  { rank: 1, sku: "KS-RNG-001", name: "Solitaire Halo Ring", views: 1842, enquiries: 64, conv: "3.5%", tone: "from-amber-200 to-rose-200" },
  { rank: 2, sku: "KS-NKL-014", name: "Layered Pearl Choker", views: 1620, enquiries: 52, conv: "3.2%", tone: "from-rose-200 to-pink-200" },
  { rank: 3, sku: "KS-BNG-009", name: "Diamond Studded Kada", views: 1410, enquiries: 48, conv: "3.4%", tone: "from-sky-200 to-blue-200" },
  { rank: 4, sku: "KS-ERR-027", name: "Polki Jhumka", views: 1284, enquiries: 41, conv: "3.2%", tone: "from-amber-200 to-yellow-200" },
  { rank: 5, sku: "KS-PND-031", name: "Sterling Silver Pendant", views: 982, enquiries: 28, conv: "2.9%", tone: "from-slate-200 to-slate-100" },
];

const SALES_REPS = [
  { name: "Rohit Sharma", avatar: "RS", leads: 124, won: 78, conv: 63, gmv: 8240000, tone: "bg-blue-200" },
  { name: "Priya Mehta", avatar: "PM", leads: 96, won: 54, conv: 56, gmv: 4820000, tone: "bg-rose-200" },
  { name: "Suresh Patel", avatar: "SP", leads: 88, won: 41, conv: 47, gmv: 3120000, tone: "bg-amber-200" },
  { name: "Anjali Iyer", avatar: "AI", leads: 72, won: 33, conv: 46, gmv: 2480000, tone: "bg-purple-200" },
];

const REGIONS = [
  { region: "Maharashtra", retailers: 18, enquiries: 142, gmv: 12400000, trend: "+18%", up: true },
  { region: "Karnataka", retailers: 12, enquiries: 96, gmv: 8260000, trend: "+12%", up: true },
  { region: "Delhi NCR", retailers: 14, enquiries: 88, gmv: 7820000, trend: "+9%", up: true },
  { region: "Tamil Nadu", retailers: 9, enquiries: 64, gmv: 5240000, trend: "-3%", up: false },
  { region: "Gujarat", retailers: 8, enquiries: 58, gmv: 4860000, trend: "+6%", up: true },
];

const inr = (n) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30D");

  return (
    <div>
      <PageHeader
        title="Analytics & Reports"
        subtitle="Trending products, sales productivity, and regional retailer activity."
        actions={
          <>
            <div className="admin-glass rounded-2xl p-1 flex">
              {PERIODS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                    period === p
                      ? "admin-active text-slate-800"
                      : "text-slate-500"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button className="admin-glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <Download className="h-4 w-4" /> Export
            </button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Kpi label="Total Enquiries" value="412" change="+22.4%" up />
        <Kpi label="Lead Conversion" value="58%" change="+4.1%" up />
        <Kpi label="Active Retailers" value="61" change="+8" up />
        <Kpi label="GMV" value={`₹${inr(38200000)}`} change="-2.1%" up={false} />
      </div>

      {/* Trending */}
      <div className="admin-card rounded-2xl mb-5">
        <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Top Trending Products
          </h3>
          <span className="text-xs text-slate-500">
            Most viewed / added to enquiry
          </span>
        </div>
        <div className="hidden md:block">
          <div className="grid grid-cols-[40px_60px_2fr_1fr_1fr_1fr] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
            <span>#</span>
            <span />
            <span>Product</span>
            <span>Views</span>
            <span>Enquiries</span>
            <span>Conversion</span>
          </div>
          {TRENDING.map((p) => (
            <div
              key={p.sku}
              className="grid grid-cols-[40px_60px_2fr_1fr_1fr_1fr] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
            >
              <span className="text-sm font-semibold text-slate-800">{p.rank}</span>
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${p.tone}`} />
              <div>
                <div className="text-sm font-semibold text-slate-800">{p.name}</div>
                <div className="text-xs font-mono text-slate-500">{p.sku}</div>
              </div>
              <span className="flex items-center gap-1.5 text-sm text-slate-700">
                <Eye className="h-3.5 w-3.5 text-slate-400" />
                {p.views.toLocaleString()}
              </span>
              <span className="text-sm font-semibold text-slate-800">{p.enquiries}</span>
              <span className="text-sm font-semibold text-emerald-600">{p.conv}</span>
            </div>
          ))}
        </div>
        <div className="md:hidden">
          {TRENDING.map((p) => (
            <div
              key={p.sku}
              className="flex items-center gap-3 px-4 py-3 border-b border-white/60 last:border-b-0"
            >
              <div className="text-sm font-semibold text-slate-400 w-5">
                {p.rank}
              </div>
              <div className={`h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${p.tone}`} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-800 truncate">
                  {p.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  {p.views.toLocaleString()} views · {p.enquiries} enq · {p.conv}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sales Performance */}
        <div className="admin-card rounded-2xl">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Sales Performance
            </h3>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <div className="px-4 sm:px-6 pb-5 space-y-3">
            {SALES_REPS.map((r) => (
              <div key={r.name} className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-slate-700 ${r.tone}`}
                >
                  {r.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800 truncate">
                      {r.name}
                    </span>
                    <span className="text-sm font-semibold text-slate-700 font-mono">
                      ₹{inr(r.gmv / 100000)}L
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-white/60 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-500"
                        style={{ width: `${r.conv}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {r.won}/{r.leads} · {r.conv}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Geo Insights */}
        <div className="admin-card rounded-2xl">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Geographical Insights
            </h3>
            <MapPin className="h-4 w-4 text-slate-400" />
          </div>
          <div className="px-4 sm:px-6 pb-5">
            {REGIONS.map((r) => (
              <div
                key={r.region}
                className="flex items-center justify-between gap-3 py-3 border-b border-white/60 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-800">
                    {r.region}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {r.retailers} retailers · {r.enquiries} enquiries
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-700 font-mono">
                    ₹{inr(r.gmv / 100000)}L
                  </div>
                  <div
                    className={`text-[11px] font-medium ${
                      r.up ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {r.trend}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievement banner */}
      <div className="admin-card rounded-2xl mt-5 p-5 flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 to-yellow-200">
          <Award className="h-6 w-6 text-amber-700" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold text-slate-800">
            Best performing month so far
          </div>
          <div className="text-xs text-slate-500">
            Maharashtra leads with ₹{inr(12400000 / 100000)}L GMV (+18% MoM).
            Push Solitaire Halo Ring inventory to top retailers.
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, change, up }) {
  return (
    <div className="admin-card rounded-2xl p-4">
      <div className="flex items-start justify-between">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
            up
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {up ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          {change}
        </span>
      </div>
      <div className="mt-2 text-xl sm:text-2xl font-semibold text-slate-800">
        {value}
      </div>
    </div>
  );
}
