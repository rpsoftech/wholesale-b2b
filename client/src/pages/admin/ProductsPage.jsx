import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Loader2,
  Package,
  Globe,
  Lock,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Square,
  EyeOff,
  Eye,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { adminProductApi } from "../../api/adminProduct";
import { publicCatalogueApi } from "../../api/publicCatalogue";

const PAGE_SIZE = 20;

const VIS_TABS = [
  { key: "", label: "All" },
  { key: "PUBLIC", label: "Public" },
  { key: "RETAILERS_ONLY", label: "Trade only" },
];

function fmtRel(date) {
  if (!date) return "—";
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function ProductsPage() {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [visibility, setVisibility] = useState("");
  const [category, setCategory] = useState("");
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const debounceRef = useRef(null);

  // Facets + stats — load once
  useEffect(() => {
    publicCatalogueApi
      .facets()
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
    refreshStats();
  }, []);

  const refreshStats = useCallback(async () => {
    try {
      const s = await adminProductApi.stats();
      setStats(s);
    } catch {
      // best-effort
    }
  }, []);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminProductApi.list({
        page,
        limit: PAGE_SIZE,
        q: q.trim() || undefined,
        visibility: visibility || undefined,
        category: category || undefined,
      });
      setRows(data.data || []);
      setMeta({ total: data.total || 0, totalPages: data.totalPages || 1 });
    } catch (err) {
      toast.error(err?.message || "Could not load products");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, q, visibility, category]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchPage, q ? 250 : 0);
    return () => clearTimeout(debounceRef.current);
  }, [fetchPage, q]);

  // Reset selection when filters change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [page, q, visibility, category]);

  const allOnPageSelected =
    rows.length > 0 && rows.every((r) => selectedIds.has(r.id));
  const someSelected = selectedIds.size > 0;

  const toggleAllOnPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) {
        rows.forEach((r) => next.delete(r.id));
      } else {
        rows.forEach((r) => next.add(r.id));
      }
      return next;
    });
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleRowVisibility = async (id, nextVisibility) => {
    // Optimistic
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, visibility: nextVisibility } : r))
    );
    try {
      await adminProductApi.update(id, { visibility: nextVisibility });
      refreshStats();
    } catch (err) {
      toast.error(err?.message || "Update failed");
      // Re-fetch to reconcile
      fetchPage();
    }
  };

  const handleBulkVisibility = async (nextVisibility) => {
    if (!someSelected) return;
    setBulkBusy(true);
    try {
      const ids = Array.from(selectedIds);
      await adminProductApi.bulkVisibility(ids, nextVisibility);
      toast.success(
        `${ids.length} product${ids.length === 1 ? "" : "s"} marked ${nextVisibility === "PUBLIC" ? "Public" : "Trade only"}`
      );
      setSelectedIds(new Set());
      fetchPage();
      refreshStats();
    } catch (err) {
      toast.error(err?.message || "Bulk update failed");
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Catalogue + visibility for the storefront and retailer portal."
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Kpi label="Total" value={stats?.total ?? "—"} tone="slate" />
        <Kpi label="Active" value={stats?.active ?? "—"} tone="emerald" />
        <Kpi label="Public" value={stats?.publicCount ?? "—"} tone="blue" />
        <Kpi label="Trade only" value={stats?.retailerOnly ?? "—"} tone="amber" />
      </div>

      {/* Tabs + search + category */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="admin-card no-scrollbar flex min-w-0 flex-1 overflow-x-auto rounded-2xl p-1">
          {VIS_TABS.map((t) => {
            const count =
              t.key === "PUBLIC"
                ? stats?.publicCount
                : t.key === "RETAILERS_ONLY"
                  ? stats?.retailerOnly
                  : stats?.total;
            return (
              <button
                key={t.key || "all"}
                type="button"
                onClick={() => {
                  setVisibility(t.key);
                  setPage(1);
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition sm:px-4 ${
                  visibility === t.key
                    ? "admin-active text-slate-800"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {t.label}
                {count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      visibility === t.key
                        ? "bg-blue-500 text-white"
                        : "bg-white/60 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="admin-glass rounded-2xl px-3 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative flex-1 lg:w-72 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Search name or SKU…"
              className="admin-glass w-full rounded-2xl py-2.5 pl-11 pr-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {someSelected && (
        <div className="admin-card mb-4 flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="text-sm font-medium text-slate-700">
            {selectedIds.size} selected
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkVisibility("PUBLIC")}
              disabled={bulkBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-500 px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-blue-600 disabled:opacity-60"
            >
              {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
              Make Public
            </button>
            <button
              type="button"
              onClick={() => handleBulkVisibility("RETAILERS_ONLY")}
              disabled={bulkBusy}
              className="admin-cta inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-medium disabled:opacity-60"
            >
              {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Mark Trade only
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="admin-glass inline-flex items-center rounded-xl px-3.5 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-white/80"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table (desktop) + cards (mobile) */}
      {loading ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Desktop */}
          <div className="admin-card hidden overflow-hidden rounded-2xl md:block">
            <div className="grid grid-cols-[44px_minmax(0,2.4fr)_minmax(0,1fr)_120px_120px_140px_120px] gap-3 border-b border-white/60 px-5 py-3 text-xs font-medium text-slate-400">
              <button
                type="button"
                onClick={toggleAllOnPage}
                className="flex h-5 w-5 items-center justify-center text-slate-400 hover:text-slate-600"
                aria-label="Select all"
              >
                {allOnPageSelected ? (
                  <CheckSquare className="h-4 w-4" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
              </button>
              <span>Product</span>
              <span>Category</span>
              <span>Variants</span>
              <span>Active</span>
              <span>Visibility</span>
              <span className="text-right">Updated</span>
            </div>
            {rows.map((r) => (
              <Row
                key={r.id}
                row={r}
                selected={selectedIds.has(r.id)}
                onSelect={() => toggleOne(r.id)}
                onVisibilityChange={(v) => handleRowVisibility(r.id, v)}
              />
            ))}
          </div>

          {/* Mobile */}
          <div className="space-y-3 md:hidden">
            {rows.map((r) => (
              <MobileCard
                key={r.id}
                row={r}
                selected={selectedIds.has(r.id)}
                onSelect={() => toggleOne(r.id)}
                onVisibilityChange={(v) => handleRowVisibility(r.id, v)}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 text-xs text-slate-600">
            Page {page} of {meta.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            disabled={page === meta.totalPages}
            className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
function Row({ row, selected, onSelect, onVisibilityChange }) {
  return (
    <div className="grid grid-cols-[44px_minmax(0,2.4fr)_minmax(0,1fr)_120px_120px_140px_120px] items-center gap-3 border-b border-white/40 px-5 py-3 transition hover:bg-white/35">
      <button
        type="button"
        onClick={onSelect}
        className="flex h-5 w-5 items-center justify-center text-slate-400 hover:text-slate-700"
        aria-label="Select"
      >
        {selected ? (
          <CheckSquare className="h-4 w-4 text-blue-600" />
        ) : (
          <Square className="h-4 w-4" />
        )}
      </button>

      <div className="flex min-w-0 items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-white">
          {row.image ? (
            <img src={row.image} alt={row.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <Package className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-slate-800">
            {row.name}
          </div>
          <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
            {row.sku}
          </div>
          {(row.isFeatured || row.isNewArrival || row.isBestSeller) && (
            <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-700">
              <Sparkles className="h-3 w-3" />
              {row.isFeatured && "Featured"}
              {row.isNewArrival && "New"}
              {row.isBestSeller && "Bestseller"}
            </div>
          )}
        </div>
      </div>

      <div className="truncate text-sm text-slate-600">{row.category?.name || "—"}</div>

      <div className="text-sm text-slate-600">
        {row.variantCount} <span className="text-slate-400">/ {row.imageCount} img</span>
      </div>

      <div>
        {row.isActive ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-600">
            <Eye className="h-3 w-3" />
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500">
            <EyeOff className="h-3 w-3" />
            Hidden
          </span>
        )}
      </div>

      <VisibilityToggle value={row.visibility} onChange={onVisibilityChange} />

      <div className="text-right text-xs text-slate-500">{fmtRel(row.updatedAt)}</div>
    </div>
  );
}

function MobileCard({ row, selected, onSelect, onVisibilityChange }) {
  return (
    <div className="admin-card rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onSelect}
          className="mt-1 flex h-5 w-5 items-center justify-center text-slate-400"
          aria-label="Select"
        >
          {selected ? <CheckSquare className="h-4 w-4 text-blue-600" /> : <Square className="h-4 w-4" />}
        </button>
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          {row.image ? (
            <img src={row.image} alt={row.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300">
              <Package className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-800">{row.name}</div>
          <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500">{row.sku}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
            <span>{row.category?.name || "—"}</span>
            <span className="text-slate-300">·</span>
            <span>{row.variantCount} variants</span>
            <span className="text-slate-300">·</span>
            <span>{fmtRel(row.updatedAt)}</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        {row.isActive ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-600">
            <Eye className="h-3 w-3" />
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500">
            <EyeOff className="h-3 w-3" />
            Hidden
          </span>
        )}
        <VisibilityToggle value={row.visibility} onChange={onVisibilityChange} />
      </div>
    </div>
  );
}

function VisibilityToggle({ value, onChange }) {
  const isPublic = value === "PUBLIC";
  return (
    <button
      type="button"
      onClick={() => onChange(isPublic ? "RETAILERS_ONLY" : "PUBLIC")}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
        isPublic
          ? "border-blue-400 bg-white text-blue-600 hover:bg-blue-50"
          : "border-amber-500 bg-gradient-to-r from-amber-400 to-amber-600 text-white"
      }`}
      title={isPublic ? "Visible to all visitors" : "Visible to logged-in retailers only"}
    >
      {isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
      {isPublic ? "Public" : "Trade only"}
    </button>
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
      <div className={`mt-2 text-2xl font-semibold sm:text-3xl ${toneMap[tone]}`}>
        {value}
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="admin-card overflow-hidden rounded-2xl">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-white/40 px-5 py-4">
          <div className="h-5 w-5 animate-pulse rounded bg-white/60" />
          <div className="h-11 w-11 animate-pulse rounded-xl bg-white/60" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-white/60" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-white/60" />
          </div>
          <div className="h-7 w-24 animate-pulse rounded bg-white/60" />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="admin-card rounded-2xl py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
        <Package className="h-6 w-6" />
      </div>
      <div className="mt-3 text-sm font-semibold text-slate-800">No products</div>
      <div className="text-xs text-slate-500">
        Sync from ERP or seed demo data, then refresh.
      </div>
    </div>
  );
}
