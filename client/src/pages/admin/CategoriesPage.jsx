import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  FolderTree,
  ChevronRight,
  Tag,
  Package,
  SlidersHorizontal,
  GripVertical,
  ArrowRight,
  Layers,
  CheckCircle2,
  Folders,
  Eye,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";

const CATEGORIES = [
  {
    id: 1,
    name: "Rings",
    slug: "rings",
    products: 142,
    children: ["Engagement", "Wedding Bands", "Cocktail", "Bridal Set"],
    active: true,
    updated: "2h ago",
  },
  {
    id: 2,
    name: "Necklaces",
    slug: "necklaces",
    products: 98,
    children: ["Choker", "Mangalsutra", "Long Chain", "Pendant Set"],
    active: true,
    updated: "1d ago",
  },
  {
    id: 3,
    name: "Earrings",
    slug: "earrings",
    products: 76,
    children: ["Studs", "Jhumkas", "Drops", "Hoops"],
    active: true,
    updated: "3d ago",
  },
  {
    id: 4,
    name: "Bangles",
    slug: "bangles",
    products: 64,
    children: ["Kada", "Bracelet", "Kangan"],
    active: true,
    updated: "5d ago",
  },
  {
    id: 5,
    name: "Pendants",
    slug: "pendants",
    products: 41,
    children: ["Religious", "Initials", "Solitaire"],
    active: false,
    updated: "2w ago",
  },
];

const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

export default function CategoriesPage() {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(CATEGORIES[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.filter((c) => {
      if (tab === "active" && !c.active) return false;
      if (tab === "inactive" && c.active) return false;
      if (q && !`${c.name} ${c.slug}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tab, query]);

  const tabCounts = {
    all: CATEGORIES.length,
    active: CATEGORIES.filter((c) => c.active).length,
    inactive: CATEGORIES.filter((c) => !c.active).length,
  };

  const selected =
    filtered.find((c) => c.id === selectedId) ||
    filtered[0] ||
    CATEGORIES.find((c) => c.id === selectedId) ||
    CATEGORIES[0];

  const totalProducts = CATEGORIES.reduce((s, c) => s + c.products, 0);
  const totalSubs = CATEGORIES.reduce((s, c) => s + c.children.length, 0);

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Top-level product taxonomy. Drives the PLP filter sidebar and storefront navigation."
        actions={
          <button className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800">
            <Plus className="h-4 w-4" /> New Category
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="Total categories" value={CATEGORIES.length} icon={Folders} tone="slate" />
        <Kpi label="Active" value={tabCounts.active} icon={CheckCircle2} tone="emerald" />
        <Kpi label="Subcategories" value={totalSubs} icon={Layers} tone="blue" />
        <Kpi label="Products linked" value={totalProducts} icon={Package} tone="amber" />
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
          <div className="relative flex-1 lg:w-64 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories…"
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

      {/* Split: list + detail */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        {/* List rail */}
        <div className="admin-card rounded-2xl p-2.5 self-start">
          <div className="px-2 pt-2 pb-2 flex items-center justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              {filtered.length}{" "}
              {filtered.length === 1 ? "category" : "categories"}
            </div>
            <button className="text-xs font-medium text-slate-500 hover:text-blue-600">
              Sort by name
            </button>
          </div>

          <div className="space-y-1">
            {filtered.map((c) => {
              const isSelected = selected && selected.id === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                    isSelected ? "admin-active" : "hover:bg-white/60"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <FolderTree className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800 truncate">
                        {c.name}
                      </span>
                      {!c.active && (
                        <span className="rounded-md border border-slate-300 text-slate-500 bg-white px-1.5 text-[10px] font-medium">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono">/{c.slug}</span>
                      <span className="text-slate-300">·</span>
                      <span>{c.products} products</span>
                      <span className="text-slate-300">·</span>
                      <span>{c.children.length} subs</span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition ${
                      isSelected ? "text-blue-600" : "text-slate-300"
                    }`}
                  />
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="px-3 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <FolderTree className="h-6 w-6" />
                </div>
                <div className="mt-3 text-sm font-semibold text-slate-800">
                  No categories found
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Try a different tab or clear the search.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detail pane */}
        {selected && (
          <div className="admin-card rounded-2xl flex flex-col">
            {/* Header */}
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-white/50 flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <FolderTree className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-semibold text-slate-800 truncate">
                      {selected.name}
                    </h2>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                        selected.active
                          ? "border-emerald-400 text-emerald-600 bg-white"
                          : "border-slate-300 text-slate-500 bg-white"
                      }`}
                    >
                      {selected.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-500">
                    /category/{selected.slug}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  title="Preview"
                  className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  title="Edit"
                  className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-white/80"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  title="Delete"
                  className="admin-glass flex h-9 w-9 items-center justify-center rounded-xl text-red-600 hover:bg-white/80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-3 divide-x divide-white/50 border-b border-white/50">
              <Stat label="Products" value={selected.products} />
              <Stat label="Subcategories" value={selected.children.length} />
              <Stat label="Updated" value={selected.updated} />
            </div>

            {/* Subcategories */}
            <div className="px-5 sm:px-6 py-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Subcategories
                </div>
                <button className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline">
                  <Plus className="h-3.5 w-3.5" /> Add subcategory
                </button>
              </div>

              <div className="space-y-2">
                {selected.children.map((ch, i) => {
                  const fakeCount = Math.max(
                    4,
                    Math.round(selected.products / selected.children.length) -
                      i * 3,
                  );
                  return (
                    <div
                      key={ch}
                      className="admin-glass rounded-xl flex items-center gap-3 px-3 py-2.5 group"
                    >
                      <GripVertical className="h-4 w-4 text-slate-300 shrink-0 cursor-grab" />
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/60 text-slate-500 shrink-0">
                        <Tag className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-slate-800 truncate">
                          {ch}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {fakeCount} products
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          title="Edit"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-white/80"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          title="Delete"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-red-600 hover:bg-white/80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {selected.children.length === 0 && (
                  <div className="py-10 text-center text-sm text-slate-500">
                    No subcategories yet. Add one to organise products further.
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-white/50 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-slate-500">
                  Showing{" "}
                  <span className="font-medium text-slate-700">
                    {selected.children.length}
                  </span>{" "}
                  subcategories under{" "}
                  <span className="font-medium text-slate-700">
                    {selected.name}
                  </span>
                  .
                </div>
                <button className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline">
                  View linked products
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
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

function Stat({ label, value }) {
  return (
    <div className="px-5 py-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </div>
      <div className="mt-1 text-base sm:text-lg font-semibold text-slate-800">
        {value}
      </div>
    </div>
  );
}
