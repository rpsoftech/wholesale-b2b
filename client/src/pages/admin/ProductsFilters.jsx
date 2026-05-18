import { useState } from "react";
import {
  ChevronDown,
  Check,
  X,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Slider } from "../../components/ui/slider";

export const FILTER_DATA = {
  types: [
    { key: "gold", label: "Gold", swatch: "bg-amber-300" },
    { key: "silver", label: "Silver", swatch: "bg-slate-300" },
    { key: "platinum", label: "Platinum", swatch: "bg-sky-200" },
  ],
  categories: [
    { key: "rings", label: "Rings", count: 142 },
    { key: "necklaces", label: "Necklaces", count: 98 },
    { key: "earrings", label: "Earrings", count: 76 },
    { key: "bangles", label: "Bangles", count: 64 },
    { key: "pendants", label: "Pendants", count: 41 },
    { key: "chains", label: "Chains", count: 38 },
  ],
  collections: [
    { key: "bridal", label: "Bridal Edit 2026" },
    { key: "diwali", label: "Diwali Special" },
    { key: "everyday", label: "Everyday Wear" },
    { key: "polki", label: "Heritage Polki" },
  ],
  purities: [
    { key: "22k", label: "22K" },
    { key: "18k", label: "18K" },
    { key: "14k", label: "14K" },
    { key: "925", label: "925 Silver" },
  ],
  colors: [
    { key: "yellow", label: "Yellow Gold", swatch: "bg-amber-300" },
    { key: "rose", label: "Rose Gold", swatch: "bg-rose-300" },
    { key: "white", label: "White Gold", swatch: "bg-slate-200" },
    { key: "two-tone", label: "Two-Tone", swatch: "bg-gradient-to-br from-amber-300 to-rose-300" },
  ],
  stones: [
    { key: "diamond", label: "Diamond" },
    { key: "polki", label: "Polki" },
    { key: "ruby", label: "Ruby" },
    { key: "emerald", label: "Emerald" },
    { key: "pearl", label: "Pearl" },
  ],
  statuses: [
    { key: "all", label: "All" },
    { key: "live", label: "Live" },
    { key: "draft", label: "Draft" },
    { key: "oos", label: "Out of Stock" },
  ],
};

export const DEFAULT_FILTERS = {
  types: [],
  categories: [],
  collections: [],
  purities: [],
  colors: [],
  stones: [],
  status: "all",
  weight: [0, 50],
};

export function countFilters(f) {
  return (
    f.types.length +
    f.categories.length +
    f.collections.length +
    f.purities.length +
    f.colors.length +
    f.stones.length +
    (f.status !== "all" ? 1 : 0) +
    (f.weight[0] !== 0 || f.weight[1] !== 50 ? 1 : 0)
  );
}

export default function ProductsFilters({ value, onChange, onClose }) {
  const update = (patch) => onChange({ ...value, ...patch });

  const toggle = (key, item) => {
    const list = value[key];
    const next = list.includes(item)
      ? list.filter((x) => x !== item)
      : [...list, item];
    update({ [key]: next });
  };

  const reset = () => onChange(DEFAULT_FILTERS);
  const active = countFilters(value);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-800">Filters</h3>
          <p className="text-xs text-slate-500">
            {active > 0 ? `${active} applied` : "Refine your catalogue"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {active > 0 && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-white/60"
              title="Reset all"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white/60 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 no-scrollbar space-y-1">
        <Section title="Metal Type" defaultOpen>
          <div className="flex flex-wrap gap-2">
            {FILTER_DATA.types.map((t) => (
              <PillSwatch
                key={t.key}
                label={t.label}
                swatch={t.swatch}
                active={value.types.includes(t.key)}
                onClick={() => toggle("types", t.key)}
              />
            ))}
          </div>
        </Section>

        <Section title="Category" defaultOpen>
          <div className="space-y-1">
            {FILTER_DATA.categories.map((c) => (
              <CheckRow
                key={c.key}
                label={c.label}
                count={c.count}
                active={value.categories.includes(c.key)}
                onClick={() => toggle("categories", c.key)}
              />
            ))}
          </div>
        </Section>

        <Section title="Collection">
          <div className="space-y-1">
            {FILTER_DATA.collections.map((c) => (
              <CheckRow
                key={c.key}
                label={c.label}
                active={value.collections.includes(c.key)}
                onClick={() => toggle("collections", c.key)}
              />
            ))}
          </div>
        </Section>

        <Section title="Purity" defaultOpen>
          <div className="grid grid-cols-3 gap-1.5">
            {FILTER_DATA.purities.map((p) => (
              <Chip
                key={p.key}
                label={p.label}
                active={value.purities.includes(p.key)}
                onClick={() => toggle("purities", p.key)}
              />
            ))}
          </div>
        </Section>

        <Section title="Metal Color" defaultOpen>
          <div className="space-y-1">
            {FILTER_DATA.colors.map((c) => (
              <button
                key={c.key}
                onClick={() => toggle("colors", c.key)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                  value.colors.includes(c.key)
                    ? "admin-active"
                    : "hover:bg-white/60"
                }`}
              >
                <div
                  className={`h-5 w-7 shrink-0 rounded-md ring-1 ring-white ${c.swatch}`}
                />
                <span className="flex-1 text-sm text-slate-700">{c.label}</span>
                {value.colors.includes(c.key) && (
                  <Check className="h-3.5 w-3.5 text-blue-600" strokeWidth={3} />
                )}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Weight Range" defaultOpen>
          <div className="px-2 pt-2">
            <Slider
              min={0}
              max={50}
              step={0.5}
              value={value.weight}
              onValueChange={(v) => update({ weight: v })}
              className="[&_[data-slot=slider-track]]:bg-white/60 [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-range]]:bg-blue-500 [&_[data-slot=slider-thumb]]:h-4 [&_[data-slot=slider-thumb]]:w-4 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-blue-500 [&_[data-slot=slider-thumb]]:bg-white [&_[data-slot=slider-thumb]]:shadow"
            />
            <div className="mt-3 flex items-center gap-2">
              <WeightInput
                value={value.weight[0]}
                onChange={(v) => update({ weight: [v, value.weight[1]] })}
              />
              <span className="text-xs text-slate-400">to</span>
              <WeightInput
                value={value.weight[1]}
                onChange={(v) => update({ weight: [value.weight[0], v] })}
              />
            </div>
          </div>
        </Section>

        <Section title="Stone Type">
          <div className="space-y-1">
            {FILTER_DATA.stones.map((s) => (
              <CheckRow
                key={s.key}
                label={s.label}
                active={value.stones.includes(s.key)}
                onClick={() => toggle("stones", s.key)}
              />
            ))}
          </div>
        </Section>

        <Section title="Status" defaultOpen>
          <div className="grid grid-cols-2 gap-1.5">
            {FILTER_DATA.statuses.map((s) => (
              <Chip
                key={s.key}
                label={s.label}
                active={value.status === s.key}
                onClick={() => update({ status: s.key })}
              />
            ))}
          </div>
        </Section>
      </div>

      {/* Footer on mobile */}
      {onClose && (
        <div className="lg:hidden border-t border-white/60 p-4 flex items-center gap-2">
          <button
            onClick={reset}
            className="admin-glass flex-1 rounded-xl py-2.5 text-sm font-medium text-slate-700"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-xl bg-blue-500 hover:bg-blue-600 py-2.5 text-sm font-medium text-white flex items-center justify-center gap-1.5"
          >
            <Sparkles className="h-4 w-4" />
            Apply{active > 0 ? ` (${active})` : ""}
          </button>
        </div>
      )}
    </div>
  );
}

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/60 last:border-b-0 py-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${
            open ? "" : "-rotate-90"
          }`}
        />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function CheckRow({ label, count, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
        active ? "admin-active" : "hover:bg-white/60"
      }`}
    >
      <span className="flex items-center gap-2.5">
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded transition ${
            active
              ? "bg-blue-500 text-white"
              : "bg-white/80 ring-1 ring-slate-300"
          }`}
        >
          {active && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
        <span className="text-sm text-slate-700">{label}</span>
      </span>
      {count !== undefined && (
        <span className="text-[11px] text-slate-400">{count}</span>
      )}
    </button>
  );
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "admin-active text-slate-800"
          : "bg-white/40 text-slate-600 hover:bg-white/70 ring-1 ring-white/60"
      }`}
    >
      {label}
    </button>
  );
}

function PillSwatch({ label, swatch, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
        active
          ? "admin-active text-slate-800"
          : "bg-white/40 text-slate-600 hover:bg-white/70 ring-1 ring-white/60"
      }`}
    >
      <span className={`h-3.5 w-3.5 rounded-full ${swatch} ring-1 ring-white`} />
      {label}
    </button>
  );
}

function WeightInput({ value, onChange }) {
  return (
    <div className="relative flex-1">
      <input
        type="number"
        min={0}
        max={50}
        step={0.5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="admin-glass w-full rounded-lg px-3 py-1.5 pr-7 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 no-spinners"
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
        g
      </span>
    </div>
  );
}
