import { useState, useMemo } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  Edit2,
  Trash2,
  Eye,
  Grid3x3,
  List,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  LayoutGrid,
  X,
  ArrowUpDown,
  MoreVertical,
  Copy,
  Archive,
  Image as ImageIcon,
  Package as PackageIcon,
  CheckCircle2,
  Hammer,
  XCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import ProductsFilters, {
  FILTER_DATA,
  DEFAULT_FILTERS,
  countFilters,
} from "./ProductsFilters.jsx";
import ProductFormDialog from "./ProductFormDialog.jsx";

const PRODUCTS = [
  { id: 1, sku: "KS-RNG-001", name: "Solitaire Halo Ring", type: "Gold", category: "Rings", variants: 6, grossWt: "4.82g", netWt: "4.10g", status: "Live", stock: 12, mtoDays: 0, images: 4, updated: "2h ago", colors: ["bg-amber-300", "bg-amber-200", "bg-slate-200"] },
  { id: 2, sku: "KS-NKL-014", name: "Layered Pearl Choker", type: "Gold", category: "Necklaces", variants: 3, grossWt: "18.40g", netWt: "17.20g", status: "Live", stock: 3, mtoDays: 0, images: 6, updated: "1d ago", colors: ["bg-amber-300", "bg-slate-200"] },
  { id: 3, sku: "KS-ERR-027", name: "Polki Jhumka", type: "Gold", category: "Earrings", variants: 4, grossWt: "9.60g", netWt: "8.85g", status: "Draft", stock: 0, mtoDays: 14, images: 3, updated: "3d ago", colors: ["bg-amber-300"] },
  { id: 4, sku: "KS-BNG-009", name: "Diamond Studded Kada", type: "Gold", category: "Bangles", variants: 8, grossWt: "24.20g", netWt: "21.40g", status: "Live", stock: 8, mtoDays: 0, images: 5, updated: "5h ago", colors: ["bg-amber-300", "bg-amber-200", "bg-slate-200"] },
  { id: 5, sku: "KS-PND-031", name: "Sterling Silver Pendant", type: "Silver", category: "Pendants", variants: 2, grossWt: "3.20g", netWt: "3.00g", status: "Live", stock: 42, mtoDays: 0, images: 2, updated: "1w ago", colors: ["bg-slate-200"] },
  { id: 6, sku: "KS-RNG-042", name: "Rose Gold Eternity Band", type: "Gold", category: "Rings", variants: 5, grossWt: "3.80g", netWt: "3.40g", status: "Out of Stock", stock: 0, mtoDays: 0, images: 4, updated: "2d ago", colors: ["bg-amber-200"] },
];

function getMonogram(name) {
  return name
    .replace(/[^A-Za-z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function ProductCover({ type, name, size = "lg" }) {
  const isGold = type === "Gold";
  const dim =
    size === "sm" ? "h-10 w-10 text-[10px] rounded-xl" :
    size === "md" ? "h-14 w-14 text-xs rounded-xl" :
    "h-16 w-16 text-sm rounded-2xl";
  const tone = isGold
    ? "bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-200 text-amber-700"
    : "bg-slate-100 ring-1 ring-white/70 text-slate-600";
  return (
    <div className={`flex items-center justify-center font-semibold tracking-wide ${dim} ${tone}`}>
      {getMonogram(name)}
    </div>
  );
}

const STATUS_STYLES = {
  Live: "border-emerald-400 text-emerald-600 bg-white",
  Draft: "border-amber-400 text-amber-600 bg-white",
  "Out of Stock": "border-red-400 text-red-600 bg-white",
};

const TYPE_STYLES = {
  Gold: "bg-amber-100 text-amber-700",
  Silver: "bg-slate-100 text-slate-600",
};

const SORTS = [
  { key: "newest", label: "Newest first" },
  { key: "most-viewed", label: "Most viewed" },
  { key: "most-enquired", label: "Most enquired" },
  { key: "weight-asc", label: "Weight: low to high" },
  { key: "weight-desc", label: "Weight: high to low" },
];

const QUICK_CATS = [
  { key: "all", label: "All" },
  ...FILTER_DATA.categories,
];

export default function ProductsPage() {
  const [view, setView] = useState("grid");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sort, setSort] = useState("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const [quickCat, setQuickCat] = useState("all");
  const [selected, setSelected] = useState(new Set());
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);

  const activeCount = countFilters(filters);
  const stats = useMemo(() => {
    const s = { total: PRODUCTS.length, live: 0, draft: 0, oos: 0 };
    PRODUCTS.forEach((p) => {
      if (p.status === "Live") s.live++;
      else if (p.status === "Draft") s.draft++;
      else if (p.status === "Out of Stock") s.oos++;
    });
    return s;
  }, []);

  const allSelected =
    selected.size > 0 && selected.size === PRODUCTS.length;

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(PRODUCTS.map((p) => p.id)));

  return (
    <div className="pb-24">
      <PageHeader
        title="Products"
        subtitle="Catalogue items shown on retailer PLP. Each product has Purity × Color × Weight variants."
        actions={
          <>
            <button className="admin-glass flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80">
              <LayoutGrid className="h-4 w-4" /> Bulk Import
            </button>
            <button
              onClick={() => setFormOpen(true)}
              className="admin-active flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800"
            >
              <Plus className="h-4 w-4" /> New Product
            </button>
          </>
        }
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="Total products" value={stats.total} tone="slate" icon={PackageIcon} />
        <Kpi label="Live" value={stats.live} tone="emerald" icon={CheckCircle2} />
        <Kpi label="Drafts" value={stats.draft} tone="amber" icon={Clock} />
        <Kpi label="Out of stock" value={stats.oos} tone="red" icon={XCircle} />
      </div>

      {/* Filter drawer */}
      {drawerOpen && (
        <>
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm"
          />
          <aside className="fixed inset-y-0 right-0 z-50 w-[340px] max-w-[92vw] admin-bg shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <ProductsFilters
              value={filters}
              onChange={setFilters}
              onClose={() => setDrawerOpen(false)}
            />
          </aside>
        </>
      )}

      {/* Toolbar */}
      <div className="admin-card rounded-2xl p-3 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search SKU or product name…"
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          onClick={() => setDrawerOpen(true)}
          className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
            activeCount > 0
              ? "admin-active text-slate-800"
              : "admin-glass text-slate-700 hover:bg-white/80"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-md bg-blue-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {activeCount}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setSortOpen((v) => !v)}
            onBlur={() => setTimeout(() => setSortOpen(false), 150)}
            className="admin-glass flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80 w-full sm:w-auto"
          >
            <ArrowUpDown className="h-4 w-4" />
            <span className="truncate">
              {SORTS.find((s) => s.key === sort)?.label}
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>
          {sortOpen && (
            <div className="absolute right-0 mt-2 w-56 admin-card rounded-xl p-1.5 z-30">
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => {
                    setSort(s.key);
                    setSortOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-left transition ${
                    sort === s.key
                      ? "admin-active text-slate-800 font-medium"
                      : "text-slate-600 hover:bg-white/60"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="admin-glass rounded-xl p-1 flex">
          <button
            onClick={() => setView("grid")}
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
              view === "grid" ? "admin-active text-slate-800" : "text-slate-500"
            }`}
            title="Grid view"
          >
            <Grid3x3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
              view === "list" ? "admin-active text-slate-800" : "text-slate-500"
            }`}
            title="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick category chips */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar pb-1">
        {QUICK_CATS.map((c) => (
          <button
            key={c.key}
            onClick={() => setQuickCat(c.key)}
            className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-medium transition ${
              quickCat === c.key
                ? "admin-active text-slate-800"
                : "admin-glass text-slate-600 hover:bg-white/80"
            }`}
          >
            {c.label}
            {c.count !== undefined && (
              <span className="ml-1.5 text-slate-400">{c.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Active filter chips + select-all */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          onClick={toggleAll}
          className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-800"
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded transition ${
              allSelected
                ? "bg-blue-500 text-white"
                : "admin-glass"
            }`}
          >
            {allSelected && (
              <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
            )}
          </span>
          <span className="font-medium">
            {selected.size > 0
              ? `${selected.size} selected`
              : `${PRODUCTS.length} products`}
          </span>
        </button>

        {activeCount > 0 && (
          <>
            <span className="h-3 w-px bg-slate-300" />
            <ActiveChips
              filters={filters}
              onRemove={(group, item) => {
                if (group === "status") {
                  setFilters({ ...filters, status: "all" });
                } else if (group === "weight") {
                  setFilters({ ...filters, weight: [0, 50] });
                } else {
                  setFilters({
                    ...filters,
                    [group]: filters[group].filter((x) => x !== item),
                  });
                }
              }}
            />
            <button
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="text-xs font-medium text-blue-600 hover:underline ml-1"
            >
              Clear all
            </button>
          </>
        )}
      </div>

      {/* Grid / List */}
      {view === "grid" ? (
        <GridView selected={selected} toggle={toggleOne} />
      ) : (
        <ListView selected={selected} toggle={toggleOne} />
      )}

      {/* Pagination */}
      <Pagination page={page} setPage={setPage} total={42} perPage={6} />

      {/* Floating bulk action bar */}
      {selected.size > 0 && (
        <BulkBar
          count={selected.size}
          onClear={() => setSelected(new Set())}
        />
      )}

      {/* New product dialog */}
      <ProductFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}

function GridView({ selected, toggle }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {PRODUCTS.map((p) => {
        const isSelected = selected.has(p.id);
        return (
          <div
            key={p.id}
            className={`admin-card rounded-2xl overflow-hidden flex flex-col transition ${
              isSelected ? "ring-2 ring-blue-500" : ""
            }`}
          >
            {/* Cover */}
            <div className="admin-glass relative h-40 flex items-center justify-center p-3 border-b border-white/40">
              <ProductCover type={p.type} name={p.name} />

              {/* Select */}
              <button
                onClick={() => toggle(p.id)}
                className={`absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-md transition ${
                  isSelected
                    ? "bg-blue-500 text-white"
                    : "bg-white/70 backdrop-blur text-slate-500 hover:bg-white"
                }`}
              >
                {isSelected && (
                  <CheckCircle2 className="h-4 w-4" strokeWidth={3} />
                )}
              </button>

              {/* Status pill */}
              <span
                className={`absolute right-3 top-3 rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[p.status]}`}
              >
                {p.status}
              </span>

              {/* SKU + image count */}
              <div className="absolute left-3 bottom-3 flex items-center gap-1.5">
                <span className="rounded-md bg-white/70 backdrop-blur px-2 py-0.5 text-[10px] font-mono text-slate-700">
                  {p.sku}
                </span>
                <span className="flex items-center gap-1 rounded-md bg-white/70 backdrop-blur px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                  <ImageIcon className="h-3 w-3" />
                  {p.images}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-800 line-clamp-1">
                    {p.name}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TYPE_STYLES[p.type]}`}
                    >
                      {p.type}
                    </span>
                    <span className="text-slate-500">{p.category}</span>
                  </div>
                </div>

                <CardMenu />
              </div>

              {/* Stock indicator */}
              <div className="mt-3">
                <StockBadge stock={p.stock} mto={p.mtoDays} />
              </div>

              {/* Variants */}
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">
                    {p.variants} variants
                  </span>
                  <div className="flex -space-x-1">
                    {p.colors.slice(0, 4).map((c, i) => (
                      <div
                        key={i}
                        className={`h-4 w-4 rounded-full ${c} ring-2 ring-white/80`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <span className="font-mono">{p.netWt}</span>
                  <span className="text-slate-400">net</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/60">
                <button className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline">
                  Manage Variants <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {p.updated}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ListView({ selected, toggle }) {
  return (
    <div className="admin-card rounded-2xl">
      <div className="hidden md:block">
        <div className="grid grid-cols-[28px_60px_1fr_1.4fr_0.8fr_0.9fr_0.9fr_0.9fr_0.8fr_60px] gap-3 px-6 py-3 text-xs font-medium text-slate-400 border-b border-white/60">
          <span />
          <span />
          <span>SKU</span>
          <span>Name</span>
          <span>Type</span>
          <span>Category</span>
          <span>Stock</span>
          <span>Net Wt</span>
          <span>Status</span>
          <span />
        </div>
        {PRODUCTS.map((p) => {
          const isSelected = selected.has(p.id);
          return (
            <div
              key={p.id}
              className={`grid grid-cols-[28px_60px_1fr_1.4fr_0.8fr_0.9fr_0.9fr_0.9fr_0.8fr_60px] items-center gap-3 px-6 py-3 border-b border-white/60 last:border-b-0 hover:bg-white/40 transition ${
                isSelected ? "bg-blue-100/40" : ""
              }`}
            >
              <button
                onClick={() => toggle(p.id)}
                className={`flex h-5 w-5 items-center justify-center rounded transition ${
                  isSelected
                    ? "bg-blue-500 text-white"
                    : "admin-glass"
                }`}
              >
                {isSelected && (
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={3} />
                )}
              </button>
              <ProductCover type={p.type} name={p.name} size="sm" />
              <span className="text-sm font-mono text-slate-600 truncate">
                {p.sku}
              </span>
              <span className="text-sm font-semibold text-slate-800 truncate">
                {p.name}
              </span>
              <span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TYPE_STYLES[p.type]}`}
                >
                  {p.type}
                </span>
              </span>
              <span className="text-sm text-slate-600 truncate">
                {p.category}
              </span>
              <StockBadge stock={p.stock} mto={p.mtoDays} compact />
              <span className="text-sm text-slate-600 font-mono">
                {p.netWt}
              </span>
              <span>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[p.status]}`}
                >
                  {p.status}
                </span>
              </span>
              <div className="flex justify-end">
                <CardMenu />
              </div>
            </div>
          );
        })}
      </div>
      <div className="md:hidden">
        {PRODUCTS.map((p) => {
          const isSelected = selected.has(p.id);
          return (
            <div
              key={p.id}
              className={`flex items-start gap-3 px-4 py-3 border-b border-white/60 last:border-b-0 ${
                isSelected ? "bg-blue-100/40" : ""
              }`}
            >
              <button
                onClick={() => toggle(p.id)}
                className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded transition ${
                  isSelected
                    ? "bg-blue-500 text-white"
                    : "admin-glass"
                }`}
              >
                {isSelected && (
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={3} />
                )}
              </button>
              <ProductCover type={p.type} name={p.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-800 truncate">
                    {p.name}
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[p.status]}`}
                  >
                    {p.status}
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-500">{p.sku}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-semibold ${TYPE_STYLES[p.type]}`}
                  >
                    {p.type}
                  </span>
                  <span>{p.category}</span>
                  <span>·</span>
                  <span>Net {p.netWt}</span>
                </div>
                <div className="mt-1.5">
                  <StockBadge stock={p.stock} mto={p.mtoDays} compact />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StockBadge({ stock, mto, compact }) {
  let icon, color, text, ring;
  if (stock > 5) {
    icon = CheckCircle2;
    color = "text-emerald-600";
    ring = "ring-emerald-200";
    text = compact ? `${stock} ready` : `${stock} in stock · Ready`;
  } else if (stock > 0) {
    icon = CheckCircle2;
    color = "text-amber-600";
    ring = "ring-amber-200";
    text = compact ? `${stock} left` : `${stock} left · Low stock`;
  } else if (mto > 0) {
    icon = Hammer;
    color = "text-blue-600";
    ring = "ring-blue-200";
    text = compact ? `MTO ${mto}d` : `Made to order · ${mto}d`;
  } else {
    icon = XCircle;
    color = "text-red-600";
    ring = "ring-red-200";
    text = compact ? "OOS" : "Out of stock";
  }
  const Icon = icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md bg-white/60 px-2 py-0.5 text-[11px] font-medium ring-1 ${ring} ${color}`}
    >
      <Icon className="h-3 w-3" />
      {text}
    </span>
  );
}

function CardMenu() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-white/60"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-44 p-1 admin-card rounded-xl border-0 !bg-transparent"
      >
        <MenuRow icon={Eye} label="View" />
        <MenuRow icon={Edit2} label="Edit" />
        <MenuRow icon={Copy} label="Duplicate" />
        <MenuRow icon={Archive} label="Archive" />
        <div className="my-1 h-px bg-white/60" />
        <MenuRow icon={Trash2} label="Delete" tone="red" />
      </PopoverContent>
    </Popover>
  );
}

function MenuRow({ icon: Icon, label, tone }) {
  return (
    <button
      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${
        tone === "red"
          ? "text-red-600 hover:bg-white/70"
          : "text-slate-700 hover:bg-white/70"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function BulkBar({ count, onClear }) {
  return (
    <div className="fixed inset-x-4 bottom-4 z-30 sm:left-auto sm:right-6 sm:bottom-6 animate-in slide-in-from-bottom-4 duration-300">
      <div className="admin-card rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl">
        <button
          onClick={onClear}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white/60"
          title="Clear selection"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="text-sm font-semibold text-slate-800 mr-2">
          {count} selected
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <BulkAction icon={Sparkles} label="Activate" />
          <BulkAction icon={Archive} label="Archive" />
          <BulkAction icon={LayoutGrid} label="Move" />
          <BulkAction icon={Trash2} label="Delete" tone="red" />
        </div>
      </div>
    </div>
  );
}

function BulkAction({ icon: Icon, label, tone }) {
  return (
    <button
      className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
        tone === "red"
          ? "text-red-600 hover:bg-white/70"
          : "text-slate-700 hover:bg-white/70"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function Pagination({ page, setPage, total, perPage }) {
  const pages = Math.ceil(total / perPage);
  const showing = `${(page - 1) * perPage + 1}–${Math.min(page * perPage, total)} of ${total}`;
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="text-xs text-slate-500">Showing {showing}</div>
      <div className="admin-card rounded-2xl p-1 flex items-center">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {nums.slice(0, 5).map((n) => (
          <button
            key={n}
            onClick={() => setPage(n)}
            className={`flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-xs font-medium transition ${
              page === n
                ? "admin-active text-slate-800"
                : "text-slate-600 hover:bg-white/60"
            }`}
          >
            {n}
          </button>
        ))}
        {pages > 5 && (
          <span className="px-2 text-slate-400 text-xs">…</span>
        )}
        <button
          onClick={() => setPage(Math.min(pages, page + 1))}
          disabled={page === pages}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white/60 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ActiveChips({ filters, onRemove }) {
  const chips = [];
  const lookups = {
    types: FILTER_DATA.types,
    categories: FILTER_DATA.categories,
    collections: FILTER_DATA.collections,
    purities: FILTER_DATA.purities,
    colors: FILTER_DATA.colors,
    stones: FILTER_DATA.stones,
  };

  Object.entries(lookups).forEach(([group, list]) => {
    filters[group].forEach((item) => {
      const found = list.find((x) => x.key === item);
      if (found) chips.push({ group, item, label: found.label });
    });
  });

  if (filters.status !== "all") {
    chips.push({
      group: "status",
      item: null,
      label: `Status: ${FILTER_DATA.statuses.find((s) => s.key === filters.status)?.label}`,
    });
  }

  if (filters.weight[0] !== 0 || filters.weight[1] !== 50) {
    chips.push({
      group: "weight",
      item: null,
      label: `Weight: ${filters.weight[0]}g – ${filters.weight[1]}g`,
    });
  }

  return chips.map((c, i) => (
    <button
      key={`${c.group}-${c.item}-${i}`}
      onClick={() => onRemove(c.group, c.item)}
      className="inline-flex items-center gap-1.5 rounded-lg admin-glass px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white/80"
    >
      {c.label}
      <X className="h-3 w-3 text-slate-400" />
    </button>
  ));
}

function Kpi({ label, value, tone, icon: Icon }) {
  const toneMap = {
    blue: { num: "text-blue-600", iconBg: "bg-blue-100 text-blue-600" },
    emerald: { num: "text-emerald-600", iconBg: "bg-emerald-100 text-emerald-600" },
    amber: { num: "text-amber-600", iconBg: "bg-amber-100 text-amber-600" },
    red: { num: "text-red-600", iconBg: "bg-red-100 text-red-600" },
    slate: { num: "text-slate-800", iconBg: "bg-slate-100 text-slate-600" },
  };
  const t = toneMap[tone] || toneMap.slate;
  return (
    <div className="admin-card rounded-2xl p-4 sm:p-5 flex items-center gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.iconBg}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </div>
        <div className={`mt-0.5 text-2xl sm:text-3xl font-semibold ${t.num}`}>
          {value}
        </div>
      </div>
    </div>
  );
}
