import { useState } from "react";
import {
  Save,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Edit2,
  History,
  CheckCircle2,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "rates", label: "Master Rates" },
  { key: "purity", label: "Purity Pricing" },
  { key: "making", label: "Making Charges" },
  { key: "history", label: "History" },
];

const METALS = [
  {
    key: "gold-24k",
    name: "Gold 24K",
    rate: 7842,
    unit: "/ g",
    change: "+0.42%",
    up: true,
    accent: "from-amber-200 to-yellow-200",
    icon: "Au",
  },
  {
    key: "silver",
    name: "Silver 999",
    rate: 96.4,
    unit: "/ g",
    change: "-0.18%",
    up: false,
    accent: "from-slate-200 to-slate-100",
    icon: "Ag",
  },
  {
    key: "platinum",
    name: "Platinum 950",
    rate: 3450,
    unit: "/ g",
    change: "+0.06%",
    up: true,
    accent: "from-sky-200 to-blue-200",
    icon: "Pt",
  },
];

const PURITY_PRICING = [
  { purity: "24K", fineness: 999, factor: "1.000", computed: "₹7,842.00" },
  { purity: "22K", fineness: 916, factor: "0.916", computed: "₹7,185.27" },
  { purity: "18K", fineness: 750, factor: "0.750", computed: "₹5,881.50" },
  { purity: "14K", fineness: 585, factor: "0.585", computed: "₹4,587.57" },
];

const MAKING = [
  { category: "Rings", min: "8%", max: "18%", default: "12%", wastage: "2%" },
  { category: "Necklaces", min: "10%", max: "22%", default: "14%", wastage: "3%" },
  { category: "Earrings", min: "8%", max: "16%", default: "12%", wastage: "2%" },
  { category: "Bangles", min: "6%", max: "14%", default: "10%", wastage: "2.5%" },
  { category: "Polki / Antique", min: "18%", max: "35%", default: "25%", wastage: "4%" },
];

const HISTORY = [
  { time: "Today, 09:30 AM", gold: 7842, silver: 96.4, platinum: 3450, source: "MCX Auto-sync" },
  { time: "Yesterday, 09:30 AM", gold: 7809, silver: 96.6, platinum: 3447, source: "MCX Auto-sync" },
  { time: "Yesterday, 04:15 PM", gold: 7820, silver: 96.5, platinum: 3450, source: "Manual override (Rohit)" },
  { time: "2 days ago, 09:30 AM", gold: 7795, silver: 96.2, platinum: 3441, source: "MCX Auto-sync" },
];

export default function LiveRatesPage() {
  const [tab, setTab] = useState("rates");
  const [auto, setAuto] = useState(true);

  return (
    <div>
      <PageHeader
        title="Live Rates & Pricing"
        subtitle="Daily metal rates feed the PDP price compute. Manual override allowed for offline negotiations."
        actions={
          <>
            <button className="admin-glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <RefreshCw className="h-4 w-4" /> Sync Now
            </button>
            <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </>
        }
      />

      {/* Status */}
      <div className="admin-card rounded-2xl px-4 sm:px-5 py-3 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">
              Auto-sync active · Last update 12 min ago
            </div>
            <div className="text-xs text-slate-500">
              Source: MCX India · Next pull at 10:00 AM
            </div>
          </div>
        </div>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <span className="text-sm text-slate-600">Auto-sync</span>
          <button
            onClick={() => setAuto((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition ${
              auto ? "bg-blue-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                auto ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </label>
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
            {t.label}
          </button>
        ))}
      </div>

      {tab === "rates" && <MasterRatesTab />}
      {tab === "purity" && <PurityTab />}
      {tab === "making" && <MakingTab />}
      {tab === "history" && <HistoryTab />}
    </div>
  );
}

function MasterRatesTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {METALS.map((m) => (
        <div key={m.key} className="admin-card rounded-2xl overflow-hidden">
          <div
            className={`h-20 bg-gradient-to-br ${m.accent} relative flex items-center justify-between p-4`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/70 backdrop-blur text-slate-800 font-semibold">
              {m.icon}
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-700/80">
                {m.name}
              </div>
              <div
                className={`mt-0.5 inline-flex items-center gap-1 rounded-md bg-white/70 backdrop-blur px-2 py-0.5 text-[11px] font-semibold ${
                  m.up ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {m.up ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {m.change}
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Current Rate
            </div>
            <div className="mt-2 flex items-end gap-2">
              <div className="text-3xl font-semibold text-slate-800">
                ₹{m.rate.toLocaleString("en-IN")}
              </div>
              <div className="text-sm text-slate-500 pb-1">{m.unit}</div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/60">
              <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Manual Override
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="relative flex-1">
                  <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    defaultValue={m.rate}
                    className="admin-glass w-full rounded-xl py-2 pl-8 pr-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <button className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700">
                  <Edit2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PurityTab() {
  return (
    <div className="admin-card rounded-2xl">
      <div className="px-4 sm:px-6 pt-5 pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Purity Pricing Logic
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Computed from 24K base rate × fineness factor. Used during PDP price compute.
        </p>
      </div>
      <div className="hidden md:block">
        <div className="grid grid-cols-[1fr_1fr_1fr_1.4fr_120px] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
          <span>Purity</span>
          <span>Fineness</span>
          <span>Factor</span>
          <span>Computed Rate / g</span>
          <span className="text-right">Actions</span>
        </div>
        {PURITY_PRICING.map((p) => (
          <div
            key={p.purity}
            className="grid grid-cols-[1fr_1fr_1fr_1.4fr_120px] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
          >
            <span className="text-sm font-semibold text-slate-800">{p.purity}</span>
            <span className="text-sm text-slate-600 font-mono">{p.fineness}</span>
            <span className="text-sm text-slate-600 font-mono">{p.factor}</span>
            <span className="text-sm font-semibold text-slate-800">{p.computed}</span>
            <div className="flex justify-end">
              <button className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60">
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {PURITY_PRICING.map((p) => (
          <div
            key={p.purity}
            className="flex items-center gap-3 px-4 py-3 border-b border-white/60 last:border-b-0"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 text-xs font-semibold">
              {p.purity}
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-slate-800">{p.computed}</div>
              <div className="text-xs text-slate-500 font-mono">
                Fineness {p.fineness} · Factor {p.factor}
              </div>
            </div>
            <button className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60">
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MakingTab() {
  return (
    <div className="admin-card rounded-2xl">
      <div className="px-4 sm:px-6 pt-5 pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Making Charges & Wastage (per category)
        </h3>
      </div>
      <div className="hidden md:block">
        <div className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_0.8fr_120px] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
          <span>Category</span>
          <span>Min</span>
          <span>Max</span>
          <span>Default</span>
          <span>Wastage</span>
          <span className="text-right">Actions</span>
        </div>
        {MAKING.map((m) => (
          <div
            key={m.category}
            className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_0.8fr_120px] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
          >
            <span className="text-sm font-semibold text-slate-800">{m.category}</span>
            <span className="text-sm text-slate-600">{m.min}</span>
            <span className="text-sm text-slate-600">{m.max}</span>
            <span className="text-sm font-semibold text-blue-600">{m.default}</span>
            <span className="text-sm text-slate-600">{m.wastage}</span>
            <div className="flex justify-end">
              <button className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60">
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {MAKING.map((m) => (
          <div
            key={m.category}
            className="px-4 py-3 border-b border-white/60 last:border-b-0"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-800">{m.category}</div>
              <button className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60">
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2 text-center">
              <Stat label="Min" value={m.min} />
              <Stat label="Max" value={m.max} />
              <Stat label="Default" value={m.default} tone="blue" />
              <Stat label="Wastage" value={m.wastage} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HistoryTab() {
  return (
    <div className="admin-card rounded-2xl">
      <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Rate Change History
        </h3>
        <span className="flex items-center gap-1 text-xs text-slate-500">
          <History className="h-3.5 w-3.5" /> Last 30 days
        </span>
      </div>
      <div className="hidden md:block">
        <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr_1.6fr] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
          <span>Timestamp</span>
          <span>Gold 24K</span>
          <span>Silver 999</span>
          <span>Platinum</span>
          <span>Source</span>
        </div>
        {HISTORY.map((h, i) => (
          <div
            key={i}
            className="grid grid-cols-[1.6fr_1fr_1fr_1fr_1.6fr] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
          >
            <span className="text-sm text-slate-700">{h.time}</span>
            <span className="text-sm font-mono text-slate-700">
              ₹{h.gold.toLocaleString("en-IN")}
            </span>
            <span className="text-sm font-mono text-slate-700">₹{h.silver}</span>
            <span className="text-sm font-mono text-slate-700">
              ₹{h.platinum.toLocaleString("en-IN")}
            </span>
            <span className="text-sm text-slate-600">{h.source}</span>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {HISTORY.map((h, i) => (
          <div
            key={i}
            className="px-4 py-3 border-b border-white/60 last:border-b-0"
          >
            <div className="text-sm font-semibold text-slate-800">{h.time}</div>
            <div className="text-xs text-slate-500">{h.source}</div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              <Stat label="Gold" value={`₹${h.gold}`} />
              <Stat label="Silver" value={`₹${h.silver}`} />
              <Stat label="Platinum" value={`₹${h.platinum}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div className="rounded-lg bg-white/60 p-1.5 ring-1 ring-white">
      <div className="text-[10px] uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div
        className={`text-sm font-semibold ${
          tone === "blue" ? "text-blue-600" : "text-slate-800"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
