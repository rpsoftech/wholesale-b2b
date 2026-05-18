import { useState } from "react";
import {
  Hammer,
  Gift,
  CreditCard,
  Plus,
  IndianRupee,
  Calendar,
  CheckCircle2,
  Clock,
  Trophy,
  Building2,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "milestones", label: "Milestones", icon: Hammer },
  { key: "referrals", label: "Referrals & Bonus", icon: Gift },
  { key: "billing", label: "Billing / Installments", icon: CreditCard },
];

const MILESTONES = [
  {
    id: "MTO-2026-018",
    sku: "KS-RNG-001",
    name: "Custom Bridal Set — Rohit S.",
    retailer: "Maharani Jewels",
    stages: ["Order Confirmed", "Wax Model", "Casting", "Polish", "QC", "Dispatch"],
    current: 3,
    eta: "May 28, 2026",
  },
  {
    id: "MTO-2026-017",
    sku: "KS-NKL-014",
    name: "Polki Choker — Priya M.",
    retailer: "Sona Chandi Bhandar",
    stages: ["Order Confirmed", "Wax Model", "Casting", "Polish", "QC", "Dispatch"],
    current: 5,
    eta: "May 18, 2026",
  },
  {
    id: "MTO-2026-016",
    sku: "KS-ERR-027",
    name: "Diamond Jhumka — Anjali I.",
    retailer: "Pearl & Co Jewellers",
    stages: ["Order Confirmed", "Wax Model", "Casting", "Polish", "QC", "Dispatch"],
    current: 1,
    eta: "Jun 02, 2026",
  },
];

const TIERS = [
  { tier: "Platinum", color: "from-slate-200 to-slate-100", text: "text-slate-700", min: "₹50L+", bonus: "5%", count: 4 },
  { tier: "Gold", color: "from-amber-200 to-yellow-200", text: "text-amber-700", min: "₹25L+", bonus: "3%", count: 12 },
  { tier: "Silver", color: "from-slate-100 to-slate-50", text: "text-slate-600", min: "₹10L+", bonus: "1.5%", count: 28 },
];

const REFERRERS = [
  { name: "Rohit Sharma", role: "Sales Agent", tier: "Platinum", referrals: 18, gmv: 8240000, bonus: 412000 },
  { name: "Priya Mehta", role: "Retailer", tier: "Gold", referrals: 9, gmv: 3120000, bonus: 93600 },
  { name: "Suresh Patel", role: "Sales Agent", tier: "Gold", referrals: 7, gmv: 2840000, bonus: 85200 },
  { name: "Anjali Iyer", role: "Retailer", tier: "Silver", referrals: 4, gmv: 1180000, bonus: 17700 },
];

const TIER_STYLE = {
  Platinum: "bg-slate-200 text-slate-700",
  Gold: "bg-amber-200 text-amber-800",
  Silver: "bg-slate-100 text-slate-600",
};

const INSTALLMENTS = [
  {
    invoice: "INV-2026-0142",
    retailer: "Maharani Jewels",
    total: 482000,
    paid: 240000,
    next: "May 25, 2026",
    schedule: ["50% Booking", "30% Pre-dispatch", "20% on Delivery"],
    current: 1,
    status: "on-track",
  },
  {
    invoice: "INV-2026-0141",
    retailer: "Royal Gold Palace",
    total: 824000,
    paid: 824000,
    next: "—",
    schedule: ["50% Booking", "50% on Delivery"],
    current: 2,
    status: "paid",
  },
  {
    invoice: "INV-2026-0139",
    retailer: "Sona Chandi Bhandar",
    total: 196500,
    paid: 0,
    next: "May 16, 2026",
    schedule: ["100% Pre-dispatch"],
    current: 0,
    status: "overdue",
  },
];

const STATUS_STYLES = {
  "on-track": "border-blue-400 text-blue-600 bg-white",
  paid: "border-emerald-400 text-emerald-600 bg-white",
  overdue: "border-red-400 text-red-600 bg-white",
};

const STATUS_LABEL = {
  "on-track": "On Track",
  paid: "Paid",
  overdue: "Overdue",
};

const inr = (n) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function AccountingPage() {
  const [tab, setTab] = useState("milestones");

  return (
    <div>
      <PageHeader
        title="Accounting & Commission"
        subtitle="Make-to-Order milestones, agent referral tiers, and high-value order installments."
        actions={
          <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
            <Plus className="h-4 w-4" /> New Entry
          </button>
        }
      />

      <div className="admin-card rounded-2xl p-1.5 mb-5 flex overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 min-w-[180px] flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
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

      {tab === "milestones" && <MilestonesTab />}
      {tab === "referrals" && <ReferralsTab />}
      {tab === "billing" && <BillingTab />}
    </div>
  );
}

function MilestonesTab() {
  return (
    <div className="space-y-4">
      {MILESTONES.map((m) => (
        <div key={m.id} className="admin-card rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Hammer className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-mono font-semibold text-slate-800">
                    {m.id}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">{m.sku}</span>
                </div>
                <div className="mt-0.5 text-sm font-semibold text-slate-800">
                  {m.name}
                </div>
                <div className="text-xs text-slate-500">
                  {m.retailer} · ETA {m.eta}
                </div>
              </div>
            </div>
            <div className="text-sm font-semibold text-blue-600 sm:text-right">
              Stage {m.current + 1} / {m.stages.length}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-6 gap-2">
            {m.stages.map((s, i) => {
              const done = i < m.current;
              const current = i === m.current;
              return (
                <div
                  key={s}
                  className={`rounded-xl p-2.5 text-center ${
                    done
                      ? "bg-emerald-100/60"
                      : current
                      ? "admin-active"
                      : "bg-white/40"
                  }`}
                >
                  <div className="flex justify-center">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : current ? (
                      <Clock className="h-4 w-4 text-blue-600" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    )}
                  </div>
                  <div
                    className={`mt-1 text-[11px] font-medium ${
                      done
                        ? "text-emerald-700"
                        : current
                        ? "text-slate-800"
                        : "text-slate-400"
                    }`}
                  >
                    {s}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function ReferralsTab() {
  return (
    <div className="space-y-5">
      {/* Tier overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {TIERS.map((t) => (
          <div key={t.tier} className="admin-card rounded-2xl overflow-hidden">
            <div
              className={`h-16 bg-gradient-to-br ${t.color} flex items-center justify-between p-4`}
            >
              <Trophy className={`h-7 w-7 ${t.text}`} />
              <span className="text-sm font-semibold text-slate-700">
                {t.count} members
              </span>
            </div>
            <div className="p-5">
              <div className="text-lg font-semibold text-slate-800">{t.tier}</div>
              <div className="text-xs text-slate-500">Min GMV: {t.min}</div>
              <div className="mt-3 pt-3 border-t border-white/60 flex items-center justify-between">
                <span className="text-xs text-slate-500">Commission</span>
                <span className="text-base font-semibold text-blue-600">{t.bonus}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Top referrers */}
      <div className="admin-card rounded-2xl">
        <div className="px-4 sm:px-6 pt-5 pb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Top Referrers (this quarter)
          </h3>
        </div>
        <div className="hidden md:block">
          <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
            <span>Name</span>
            <span>Tier</span>
            <span>Referrals</span>
            <span>GMV</span>
            <span>Bonus Earned</span>
          </div>
          {REFERRERS.map((r) => (
            <div
              key={r.name}
              className="grid grid-cols-[1.6fr_1fr_1fr_1fr_1fr] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40"
            >
              <div>
                <div className="text-sm font-semibold text-slate-800">{r.name}</div>
                <div className="text-xs text-slate-500">{r.role}</div>
              </div>
              <span
                className={`inline-flex w-fit items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ${TIER_STYLE[r.tier]}`}
              >
                {r.tier}
              </span>
              <span className="text-sm text-slate-600">{r.referrals}</span>
              <span className="text-sm text-slate-700 font-mono">
                ₹{inr(r.gmv)}
              </span>
              <span className="text-sm font-semibold text-emerald-600">
                ₹{inr(r.bonus)}
              </span>
            </div>
          ))}
        </div>
        <div className="md:hidden">
          {REFERRERS.map((r) => (
            <div
              key={r.name}
              className="px-4 py-3 border-b border-white/60 last:border-b-0"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-800">{r.name}</div>
                  <div className="text-xs text-slate-500">{r.role}</div>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${TIER_STYLE[r.tier]}`}
                >
                  {r.tier}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <Stat label="Refs" value={r.referrals} />
                <Stat label="GMV" value={`₹${inr(r.gmv / 100000)}L`} />
                <Stat label="Bonus" value={`₹${inr(r.bonus)}`} tone="emerald" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BillingTab() {
  return (
    <div className="space-y-4">
      {INSTALLMENTS.map((b) => {
        const pct = (b.paid / b.total) * 100;
        return (
          <div key={b.invoice} className="admin-card rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-mono font-semibold text-slate-800">
                      {b.invoice}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[b.status]}`}
                    >
                      {STATUS_LABEL[b.status]}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                    <Building2 className="h-3.5 w-3.5" />
                    {b.retailer}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Total</div>
                <div className="text-lg font-semibold text-slate-800">
                  ₹{inr(b.total)}
                </div>
                <div className="text-xs text-emerald-600 font-medium">
                  Paid ₹{inr(b.paid)} ({Math.round(pct)}%)
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-1.5 w-full rounded-full bg-white/60 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {b.schedule.map((s, i) => (
                <div
                  key={s}
                  className={`rounded-xl p-2.5 text-xs ${
                    i < b.current
                      ? "bg-emerald-100/60 text-emerald-700"
                      : i === b.current
                      ? "admin-active text-slate-800 font-medium"
                      : "bg-white/40 text-slate-500"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {i < b.current && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {i === b.current && <Clock className="h-3.5 w-3.5" />}
                    {s}
                  </div>
                </div>
              ))}
            </div>

            {b.status !== "paid" && (
              <div className="mt-3 flex items-center justify-between pt-3 border-t border-white/60">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Next due: {b.next}
                </span>
                <button className="flex items-center gap-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 px-3 py-1.5 text-xs font-medium text-white">
                  <IndianRupee className="h-3.5 w-3.5" /> Record Payment
                </button>
              </div>
            )}
          </div>
        );
      })}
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
          tone === "emerald" ? "text-emerald-600" : "text-slate-800"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
