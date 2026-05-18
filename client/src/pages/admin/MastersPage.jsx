import { useMemo, useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Palette,
  Gem,
  Scale,
  Sparkles,
  Search,
  Layers,
  Package,
  CheckCircle2,
  Calendar,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const TABS = [
  { key: "metal-colors", label: "Metal Colors", icon: Palette },
  { key: "purities", label: "Purities", icon: Gem },
  { key: "weight-units", label: "Weight Units", icon: Scale },
  { key: "stone-types", label: "Stone Types", icon: Sparkles },
];

const METAL_COLORS = [
  { id: 1, name: "Yellow Gold", code: "YG", swatch: "bg-amber-300", used: 184, active: true },
  { id: 2, name: "Rose Gold", code: "RG", swatch: "bg-amber-200", used: 142, active: true },
  { id: 3, name: "White Gold", code: "WG", swatch: "bg-slate-200", used: 96, active: true },
  { id: 4, name: "Two-Tone", code: "2T", swatch: "two-tone", used: 38, active: true },
];

const PURITIES = [
  { id: 1, name: "22K", value: "22 Karat", fineness: 916, used: 220, active: true },
  { id: 2, name: "18K", value: "18 Karat", fineness: 750, used: 168, active: true },
  { id: 3, name: "14K", value: "14 Karat", fineness: 585, used: 52, active: true },
  { id: 4, name: "925 Silver", value: "Sterling", fineness: 925, used: 74, active: false },
];

const WEIGHT_UNITS = [
  { id: 1, name: "Gram", code: "g", base: true, ratio: "1.0000" },
  { id: 2, name: "Carat", code: "ct", base: false, ratio: "0.2000" },
  { id: 3, name: "Tola", code: "tola", base: false, ratio: "11.6638" },
];

const STONE_TYPES = [
  { id: 1, name: "Diamond", code: "DIA", swatch: "bg-blue-100", used: 96, active: true },
  { id: 2, name: "Polki", code: "POL", swatch: "bg-amber-100", used: 64, active: true },
  { id: 3, name: "Ruby", code: "RUB", swatch: "bg-red-100", used: 42, active: true },
  { id: 4, name: "Emerald", code: "EMR", swatch: "bg-emerald-100", used: 38, active: true },
  { id: 5, name: "Pearl", code: "PRL", swatch: "bg-slate-100", used: 24, active: true },
];

const TAB_COUNTS = {
  "metal-colors": METAL_COLORS.length,
  purities: PURITIES.length,
  "weight-units": WEIGHT_UNITS.length,
  "stone-types": STONE_TYPES.length,
};

const ADD_LABEL = {
  "metal-colors": "Add Metal Color",
  purities: "Add Purity",
  "weight-units": "Add Unit",
  "stone-types": "Add Stone Type",
};

export default function MastersPage() {
  const [tab, setTab] = useState("metal-colors");
  const [query, setQuery] = useState("");

  const totalEntries =
    METAL_COLORS.length +
    PURITIES.length +
    WEIGHT_UNITS.length +
    STONE_TYPES.length;
  const totalLinked =
    METAL_COLORS.reduce((s, x) => s + x.used, 0) +
    PURITIES.reduce((s, x) => s + x.used, 0) +
    STONE_TYPES.reduce((s, x) => s + x.used, 0);
  const activeCount =
    METAL_COLORS.filter((x) => x.active).length +
    PURITIES.filter((x) => x.active).length +
    STONE_TYPES.filter((x) => x.active).length +
    WEIGHT_UNITS.length;

  return (
    <div>
      <PageHeader
        title="Masters"
        subtitle="Reusable lookups consumed by PLP filters and PDP variant selectors."
        actions={
          <>
            <button className="admin-glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <SlidersHorizontal className="h-4 w-4" /> Import
            </button>
            <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
              <Plus className="h-4 w-4" /> {ADD_LABEL[tab]}
            </button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="Total entries" value={totalEntries} icon={Layers} tone="slate" />
        <Kpi label="Active lookups" value={activeCount} icon={CheckCircle2} tone="emerald" />
        <Kpi label="Products tagged" value={totalLinked} icon={Package} tone="blue" />
        <Kpi label="Last updated" value="Today" icon={Calendar} tone="amber" />
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col gap-3 mb-5 lg:flex-row lg:items-center">
        <div className="admin-card rounded-2xl p-1 flex overflow-x-auto no-scrollbar flex-1 min-w-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key);
                setQuery("");
              }}
              className={`flex items-center gap-2 rounded-xl px-3.5 sm:px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                tab === t.key
                  ? "admin-active text-slate-800"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                  tab === t.key
                    ? "bg-blue-500 text-white"
                    : "bg-white/60 text-slate-500"
                }`}
              >
                {TAB_COUNTS[t.key]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative flex-1 lg:w-72 lg:flex-initial">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${TABS.find((t) => t.key === tab)?.label.toLowerCase()}…`}
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {tab === "metal-colors" && <MetalColorsTab query={query} />}
      {tab === "purities" && <PuritiesTab query={query} />}
      {tab === "weight-units" && <WeightUnitsTab query={query} />}
      {tab === "stone-types" && <StoneTypesTab query={query} />}
    </div>
  );
}

function MetalColorsTab({ query }) {
  const rows = useFilter(METAL_COLORS, query, (m) => `${m.name} ${m.code}`);
  const maxUsed = Math.max(...METAL_COLORS.map((m) => m.used), 1);

  if (rows.length === 0) return <EmptyState icon={Palette} label="metal colors" />;

  return (
    <div className="admin-card rounded-2xl">
      <SectionHeader
        title="Metal Colors"
        meta={`${rows.length} of ${METAL_COLORS.length}`}
      />
      <div className="hidden md:block">
        <div className="grid grid-cols-[80px_1.4fr_1fr_1.4fr_100px_100px] gap-4 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 border-b border-white/60">
          <span>Swatch</span>
          <span>Name</span>
          <span>Code</span>
          <span>Usage</span>
          <span>Status</span>
          <span className="text-right">Actions</span>
        </div>
        {rows.map((m) => (
          <div
            key={m.id}
            className="grid grid-cols-[80px_1.4fr_1fr_1.4fr_100px_100px] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40 transition"
          >
            <Swatch swatch={m.swatch} className="h-8 w-12" />
            <span className="text-sm font-semibold text-slate-800">{m.name}</span>
            <span className="text-sm text-slate-600 font-mono">{m.code}</span>
            <UsageBar value={m.used} max={maxUsed} />
            <StatusPill active={m.active} />
            <div className="flex justify-end">
              <RowActions />
            </div>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {rows.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-3 px-4 py-3 border-b border-white/60 last:border-b-0"
          >
            <Swatch swatch={m.swatch} className="h-10 w-12 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800 truncate">
                  {m.name}
                </span>
                <StatusPill active={m.active} small />
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                <span className="font-mono">{m.code}</span> · {m.used} products
              </div>
            </div>
            <RowActions />
          </div>
        ))}
      </div>
    </div>
  );
}

function PuritiesTab({ query }) {
  const rows = useFilter(PURITIES, query, (p) => `${p.name} ${p.value} ${p.fineness}`);
  const maxUsed = Math.max(...PURITIES.map((p) => p.used), 1);

  if (rows.length === 0) return <EmptyState icon={Gem} label="purities" />;

  return (
    <div className="admin-card rounded-2xl">
      <SectionHeader
        title="Purities"
        meta={`${rows.length} of ${PURITIES.length}`}
      />
      <div className="hidden md:block">
        <div className="grid grid-cols-[80px_1fr_1fr_1.4fr_100px_100px] gap-4 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 border-b border-white/60">
          <span>Karat</span>
          <span>Description</span>
          <span>Fineness</span>
          <span>Usage</span>
          <span>Status</span>
          <span className="text-right">Actions</span>
        </div>
        {rows.map((p) => (
          <div
            key={p.id}
            className="grid grid-cols-[80px_1fr_1fr_1.4fr_100px_100px] items-center gap-4 px-6 py-3.5 border-b border-white/60 last:border-b-0 hover:bg-white/40 transition"
          >
            <div className="flex h-10 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-200 text-amber-700 text-xs font-semibold">
              {p.name}
            </div>
            <span className="text-sm text-slate-700">{p.value}</span>
            <span className="text-sm text-slate-600 font-mono">{p.fineness}</span>
            <UsageBar value={p.used} max={maxUsed} />
            <StatusPill active={p.active} />
            <div className="flex justify-end">
              <RowActions />
            </div>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        {rows.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 px-4 py-3 border-b border-white/60 last:border-b-0"
          >
            <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-200 text-amber-700 text-xs font-semibold">
              {p.name}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800 truncate">
                  {p.value}
                </span>
                <StatusPill active={p.active} small />
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Fineness <span className="font-mono">{p.fineness}</span> ·{" "}
                {p.used} products
              </div>
            </div>
            <RowActions />
          </div>
        ))}
      </div>
    </div>
  );
}

function WeightUnitsTab({ query }) {
  const rows = useFilter(WEIGHT_UNITS, query, (w) => `${w.name} ${w.code}`);

  if (rows.length === 0) return <EmptyState icon={Scale} label="weight units" />;

  return (
    <div className="admin-card rounded-2xl">
      <SectionHeader
        title="Weight Units"
        meta={`${rows.length} of ${WEIGHT_UNITS.length}`}
      />
      <div className="px-4 sm:px-6 pb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {rows.map((w) => (
            <div
              key={w.id}
              className="admin-glass rounded-2xl p-4 flex items-center gap-3"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <Scale className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800 truncate">
                    {w.name}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    ({w.code})
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  {w.base ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-blue-400 bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                      <Star className="h-2.5 w-2.5 fill-blue-500 text-blue-500" />
                      Base unit
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500">
                      1{w.code} ={" "}
                      <span className="font-mono text-slate-700">{w.ratio}</span> g
                    </span>
                  )}
                </div>
              </div>
              <RowActions />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StoneTypesTab({ query }) {
  const rows = useFilter(STONE_TYPES, query, (s) => `${s.name} ${s.code}`);

  if (rows.length === 0) return <EmptyState icon={Sparkles} label="stone types" />;

  return (
    <div className="admin-card rounded-2xl">
      <SectionHeader
        title="Stone Types"
        meta={`${rows.length} of ${STONE_TYPES.length}`}
      />
      <div className="px-4 sm:px-6 pb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {rows.map((s) => (
          <div
            key={s.id}
            className="admin-glass rounded-2xl p-4 flex items-center gap-3 group"
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${s.swatch} ring-1 ring-white/70`}
            >
              <Sparkles className="h-5 w-5 text-slate-700/70" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-800 truncate">
                {s.name}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                <span className="font-mono">{s.code}</span>
                <span className="text-slate-300">·</span>
                <span>{s.used} products</span>
              </div>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition">
              <RowActions />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- shared bits ---------------- */

function useFilter(list, query, accessor) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((x) => accessor(x).toLowerCase().includes(q));
  }, [list, query, accessor]);
}

function SectionHeader({ title, meta }) {
  return (
    <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {title}
      </h3>
      {meta && (
        <span className="text-[11px] font-medium text-slate-400">{meta}</span>
      )}
    </div>
  );
}

function RowActions() {
  return (
    <div className="flex items-center gap-1">
      <button
        title="Edit"
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/70 transition"
      >
        <Edit2 className="h-3.5 w-3.5" />
      </button>
      <button
        title="Delete"
        className="flex h-7 w-7 items-center justify-center rounded-lg text-red-600 hover:bg-white/70 transition"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function StatusPill({ active, small }) {
  const size = small
    ? "text-[10px] px-1.5 py-0"
    : "text-[10px] px-2 py-0.5";
  if (active) {
    return (
      <span
        className={`inline-flex items-center rounded-md border border-emerald-400 bg-white font-medium text-emerald-600 ${size}`}
      >
        Active
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center rounded-md border border-slate-300 bg-white font-medium text-slate-500 ${size}`}
    >
      Inactive
    </span>
  );
}

function UsageBar({ value, max }) {
  const pct = Math.max(4, Math.round((value / max) * 100));
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-white/60 overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-slate-600 font-medium tabular-nums w-12 text-right">
        {value}
      </span>
    </div>
  );
}

function Swatch({ swatch, className = "" }) {
  if (swatch === "two-tone") {
    return (
      <div
        className={`relative rounded-lg overflow-hidden ring-1 ring-white/80 ${className}`}
      >
        <div className="absolute inset-0 bg-amber-300" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-slate-200" />
      </div>
    );
  }
  return (
    <div className={`rounded-lg ring-1 ring-white/80 ${swatch} ${className}`} />
  );
}

function EmptyState({ icon: Icon, label }) {
  return (
    <div className="admin-card rounded-2xl py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
        <Icon className="h-6 w-6" />
      </div>
      <div className="mt-4 text-sm font-semibold text-slate-800">
        No {label} found
      </div>
      <div className="mt-1 text-xs text-slate-500">
        Try a different search or add a new entry.
      </div>
    </div>
  );
}

function Kpi({ label, value, tone, icon: Icon }) {
  const toneMap = {
    blue: "bg-blue-100 text-blue-600",
    emerald: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-700",
    slate: "bg-white/60 text-slate-700",
  };
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${toneMap[tone]}`}
      >
        {Icon && <Icon className="h-5 w-5" />}
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>
        <div className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-800">
          {value}
        </div>
      </div>
    </div>
  );
}
