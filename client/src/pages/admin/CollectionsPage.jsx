import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  SlidersHorizontal,
  Star,
  Layers,
  CheckCircle2,
  FileEdit,
  Package,
  Sparkles,
  ArrowUpDown,
  ExternalLink,
  Calendar,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const COLLECTIONS = [
  {
    id: 1,
    name: "Bridal Edit 2026",
    slug: "bridal-edit-2026",
    products: 36,
    featured: true,
    status: "Live",
    position: 1,
    updated: "2h ago",
    description: "Heirloom-grade pieces curated for the 2026 wedding season.",
  },
  {
    id: 2,
    name: "Diwali Special",
    slug: "diwali-special",
    products: 52,
    featured: true,
    status: "Live",
    position: 2,
    updated: "Yesterday",
    description: "Festive sets, lakshmi coins and gifting essentials.",
  },
  {
    id: 3,
    name: "Everyday Wear",
    slug: "everyday-wear",
    products: 84,
    featured: false,
    status: "Live",
    position: 3,
    updated: "3d ago",
    description: "Lightweight daily pieces — under 12g, hallmarked.",
  },
  {
    id: 4,
    name: "Heritage Polki",
    slug: "heritage-polki",
    products: 24,
    featured: true,
    status: "Live",
    position: 4,
    updated: "5d ago",
    description: "Uncut-diamond couture for connoisseurs.",
  },
  {
    id: 5,
    name: "Festive 2025",
    slug: "festive-2025",
    products: 41,
    featured: false,
    status: "Draft",
    position: 5,
    updated: "2w ago",
    description: "Prior-year edit kept for restock reference.",
  },
  {
    id: 6,
    name: "Temple Jewellery",
    slug: "temple-jewellery",
    products: 18,
    featured: false,
    status: "Archived",
    position: 6,
    updated: "1mo ago",
    description: "South-Indian temple motifs · archived range.",
  },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "live", label: "Live" },
  { key: "draft", label: "Draft" },
  { key: "archived", label: "Archived" },
];

const STATUS_STYLES = {
  Live: "border-emerald-400 text-emerald-600 bg-white",
  Draft: "border-amber-400 text-amber-600 bg-white",
  Archived: "border-slate-300 text-slate-500 bg-white",
};

export default function CollectionsPage() {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLLECTIONS.filter((c) => {
      if (tab === "live" && c.status !== "Live") return false;
      if (tab === "draft" && c.status !== "Draft") return false;
      if (tab === "archived" && c.status !== "Archived") return false;
      if (q && !`${c.name} ${c.slug}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tab, query]);

  const tabCounts = {
    all: COLLECTIONS.length,
    live: COLLECTIONS.filter((c) => c.status === "Live").length,
    draft: COLLECTIONS.filter((c) => c.status === "Draft").length,
    archived: COLLECTIONS.filter((c) => c.status === "Archived").length,
  };

  const featuredCount = COLLECTIONS.filter((c) => c.featured).length;
  const totalProducts = COLLECTIONS.reduce((s, c) => s + c.products, 0);

  return (
    <div>
      <PageHeader
        title="Collections"
        subtitle="Curated product groupings shown on the storefront and in PLP filters."
        actions={
          <>
            <button className="admin-glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <ArrowUpDown className="h-4 w-4" /> Reorder
            </button>
            <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
              <Plus className="h-4 w-4" /> New Collection
            </button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi
          label="Total collections"
          value={COLLECTIONS.length}
          icon={Layers}
          tone="slate"
        />
        <Kpi
          label="Live"
          value={tabCounts.live}
          icon={CheckCircle2}
          tone="emerald"
        />
        <Kpi
          label="Featured"
          value={featuredCount}
          icon={Sparkles}
          tone="amber"
        />
        <Kpi
          label="Products linked"
          value={totalProducts}
          icon={Package}
          tone="blue"
        />
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col gap-3 mb-5 lg:flex-row lg:items-center">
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
                {tabCounts[t.key]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search collections…"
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

      {/* Grid of collections */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <CollectionCard key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <div className="admin-card rounded-2xl py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <Layers className="h-6 w-6" />
          </div>
          <div className="mt-4 text-sm font-semibold text-slate-800">
            No collections found
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Try a different tab or clear the search.
          </div>
        </div>
      )}
    </div>
  );
}

function CollectionCard({ c }) {
  const monogram = c.name
    .replace(/[^A-Za-z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  return (
    <div className="admin-card rounded-2xl overflow-hidden flex flex-col group">
      {/* Cover */}
      <div className="admin-glass relative h-32 flex items-center justify-center border-b border-white/40">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
          <span className="text-lg font-semibold tracking-wide">
            {monogram}
          </span>
        </div>

        <div className="absolute left-3 top-3 flex h-7 items-center rounded-md bg-white/70 backdrop-blur px-2 text-[11px] font-semibold text-slate-600">
          #{String(c.position).padStart(2, "0")}
        </div>

        {c.featured && (
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-200 px-2 py-1 text-[10px] font-semibold text-amber-700">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> Featured
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-800 truncate">
              {c.name}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 truncate">
              /collection/{c.slug}
            </div>
          </div>
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[c.status]}`}
          >
            {c.status}
          </span>
        </div>

        <p className="mt-3 text-xs text-slate-500 line-clamp-2 min-h-[2rem]">
          {c.description}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="admin-glass rounded-xl px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              <Package className="h-3 w-3" /> Products
            </div>
            <div className="mt-0.5 text-sm font-semibold text-slate-800">
              {c.products}
            </div>
          </div>
          <div className="admin-glass rounded-xl px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              <Calendar className="h-3 w-3" /> Updated
            </div>
            <div className="mt-0.5 text-sm font-semibold text-slate-800 truncate">
              {c.updated}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/50 flex items-center justify-between">
          <button className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline">
            <Eye className="h-3.5 w-3.5" /> Preview
            <ExternalLink className="h-3 w-3 opacity-60" />
          </button>
          <div className="flex items-center gap-1">
            <button
              title="Edit"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/70 transition"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            <button
              title="Duplicate"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/70 transition"
            >
              <FileEdit className="h-3.5 w-3.5" />
            </button>
            <button
              title="Delete"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600 hover:bg-white/70 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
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
