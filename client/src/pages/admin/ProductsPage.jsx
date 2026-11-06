import { useCallback, useEffect, useRef, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Loader2,
  Package,
  PackageX,
  Globe,
  Lock,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Square,
  EyeOff,
  Eye,
  Sparkles,
  Boxes,
  CheckCircle2,
  X,
  ImageOff,
  Star,
  Database,
  Pencil,
  RefreshCw,
  LayoutGrid,
  List,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import { CATEGORY_ICON } from "../../components/home/jewelIcons";
import { adminProductApi } from "../../api/adminProduct";
import ProductFormDialog, { ErpChip } from "./ProductFormDialog.jsx";
import {
  fmtRel,
  fmtTradeTerms,
  fmtWeight,
  mediaUploadHref,
} from "./productFormat.js";

const PAGE_SIZE = 20;
const PAGE_SIZE_OPTIONS = [20, 50, 100, 200];

const VIS_TABS = [
  { key: "", label: "All" },
  // { key: "PUBLIC", label: "Public" }, // hidden — not needed on the tab bar
  { key: "RETAILERS_ONLY", label: "Trade only" },
];

// Source filter → API params. "erp-removed" = ERP pieces no longer in the ERP.
const SOURCE_OPTIONS = [
  { key: "", label: "All sources" },
  { key: "erp", label: "ERP" },
  { key: "manual", label: "Manual" },
  { key: "erp-removed", label: "Out of stock" },
];
const IMAGE_OPTIONS = [
  { key: "", label: "All images" },
  { key: "with", label: "With images" },
  { key: "without", label: "Without images" },
];
const STATUS_OPTIONS = [
  { key: "", label: "Any status" },
  { key: "active", label: "Published" },
  { key: "hidden", label: "Unpublished" },
];

/** Initial filters from the URL (deep links from the ERP Sync page). */
const VIEW_KEY = "rp-admin-products-view";

function filtersFromUrl(sp) {
  const src = sp.get("source");
  const erpActive = sp.get("erpActive");
  const images = sp.get("images") || (sp.get("hasImages") === "false" ? "without" : sp.get("hasImages") === "true" ? "with" : "");
  const size = Number(sp.get("limit"));
  return {
    source: src === "erp" && erpActive === "false" ? "erp-removed" : src === "erp" || src === "manual" ? src : "",
    images: images === "with" || images === "without" ? images : "",
    status: sp.get("status") === "active" || sp.get("status") === "hidden" ? sp.get("status") : "",
    visibility: ["PUBLIC", "RETAILERS_ONLY"].includes(sp.get("visibility")) ? sp.get("visibility") : "",
    category: sp.get("category") || "",
    q: sp.get("q") || "",
    page: Math.max(1, parseInt(sp.get("page"), 10) || 1),
    pageSize: PAGE_SIZE_OPTIONS.includes(size) ? size : PAGE_SIZE,
  };
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialFilters] = useState(() => filtersFromUrl(searchParams));
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(initialFilters.page);
  const [pageSize, setPageSize] = useState(initialFilters.pageSize);
  const [q, setQ] = useState(initialFilters.q);
  const [visibility, setVisibility] = useState(initialFilters.visibility);
  const [category, setCategory] = useState(initialFilters.category);
  const [source, setSource] = useState(initialFilters.source);
  const [images, setImages] = useState(initialFilters.images);
  const [status, setStatus] = useState(initialFilters.status);
  const [editing, setEditing] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [galleryFor, setGalleryFor] = useState(null);
  // List / grid — remembered per browser (a convenience, safe to lose).
  const [view, setViewState] = useState(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
    } catch {
      return "list";
    }
  });
  const setView = (v) => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      // storage unavailable — the choice just won't persist
    }
  };
  const debounceRef = useRef(null);

  // Opened from the topbar search: show that product (filters cleared, list
  // narrowed to its SKU) and open its edit dialog. Keyed on location.key so
  // picking a result while already on this page works too.
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const hit = location.state?.adminSearch;
    if (!hit) return;
    setQ(hit.q || "");
    setVisibility("");
    setCategory("");
    setSource("");
    setImages("");
    setStatus("");
    setPage(1);
    if (hit.product) setEditing(hit.product);
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const refreshStats = useCallback(async () => {
    try {
      const s = await adminProductApi.stats();
      setStats(s);
    } catch {
      // best-effort
    }
  }, []);

  // Categories (all, incl. empty — admins can re-file into any) + stats — load once
  useEffect(() => {
    adminProductApi
      .categories()
      .then((d) => setCategories(Array.isArray(d) ? d : []))
      .catch(() => {});
    refreshStats();
  }, [refreshStats]);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminProductApi.list({
        page,
        limit: pageSize,
        q: q.trim() || undefined,
        visibility: visibility || undefined,
        category: category || undefined,
        // Booleans go as "true"/"false" strings — the API parses them strictly.
        isActive: status === "active" ? "true" : status === "hidden" ? "false" : undefined,
        source: source === "erp-removed" ? "erp" : source || undefined,
        erpActive: source === "erp-removed" ? "false" : undefined,
        hasImages: images === "with" ? "true" : images === "without" ? "false" : undefined,
      });
      setRows(data.data || []);
      setMeta({ total: data.total || 0, totalPages: data.totalPages || 1 });
    } catch (err) {
      toast.error(err?.message || "Could not load products");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, q, visibility, category, source, images, status]);

  // Keep the URL in sync with the current filters + pagination so a refresh
  // (or a shared link / back button) restores exactly this view.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (visibility) sp.set("visibility", visibility);
    if (category) sp.set("category", category);
    if (status) sp.set("status", status);
    if (images) sp.set("images", images);
    if (source === "erp-removed") {
      sp.set("source", "erp");
      sp.set("erpActive", "false");
    } else if (source) {
      sp.set("source", source);
    }
    if (page > 1) sp.set("page", String(page));
    if (pageSize !== PAGE_SIZE) sp.set("limit", String(pageSize));
    setSearchParams(sp, { replace: true });
  }, [q, visibility, category, status, images, source, page, pageSize, setSearchParams]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchPage, q ? 250 : 0);
    return () => clearTimeout(debounceRef.current);
  }, [fetchPage, q]);

  // Reset selection when filters change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [page, q, visibility, category, source, images, status]);

  const filtersActive = Boolean(q || visibility || category || source || images || status);
  // Out-of-stock pieces (ERP reported inactive). Show the indication only when
  // the feed actually has some — while everything is active, nothing appears.
  const hasOos = (stats?.outOfStock ?? 0) > 0;
  const clearFilters = () => {
    setQ("");
    setVisibility("");
    setCategory("");
    setSource("");
    setImages("");
    setStatus("");
    setPage(1);
  };

  const handleSaved = (updated) => {
    if (updated?.id) {
      setRows((prev) => prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)));
    } else {
      fetchPage();
    }
    refreshStats();
  };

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

  const handleBulkPublish = async (publish) => {
    if (!someSelected) return;
    setBulkBusy(true);
    try {
      const ids = Array.from(selectedIds);
      await adminProductApi.bulkPublish(ids, publish);
      toast.success(
        `${ids.length} product${ids.length === 1 ? "" : "s"} ${publish ? "published — now live on the website" : "unpublished"}`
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
      <div
        className={`mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${
          hasOos ? "xl:grid-cols-7" : "xl:grid-cols-6"
        }`}
      >
        <Kpi label="Total catalogue" value={stats?.total ?? "—"} tone="slate" icon={Boxes} />
        <Kpi label="Published" value={stats?.active ?? "—"} tone="emerald" icon={CheckCircle2} />
        <Kpi label="Public" value={stats?.publicCount ?? "—"} tone="blue" icon={Globe} />
        <Kpi label="Trade only" value={stats?.retailerOnly ?? "—"} tone="amber" icon={Lock} />
        <Kpi
          label="ERP products"
          value={stats?.erp ?? "—"}
          tone="slate"
          icon={Database}
          sub={stats?.erpRemoved ? `${stats.erpRemoved} removed from ERP` : undefined}
          active={source === "erp"}
          onClick={() => {
            setSource(source === "erp" ? "" : "erp");
            setPage(1);
          }}
        />
        <Kpi
          label="Without images"
          value={stats?.withoutImages ?? "—"}
          tone="amber"
          icon={ImageOff}
          sub="Across the catalogue"
          active={images === "without"}
          onClick={() => {
            setImages(images === "without" ? "" : "without");
            setPage(1);
          }}
        />
        {hasOos && (
          <Kpi
            label="Out of stock"
            value={stats?.outOfStock ?? "—"}
            tone="rose"
            icon={PackageX}
            sub="ERP marked inactive"
            active={source === "erp-removed"}
            onClick={() => {
              setSource(source === "erp-removed" ? "" : "erp-removed");
              setPage(1);
            }}
          />
        )}
      </div>

      {/* Tabs + search + category */}
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="admin-card no-scrollbar flex min-w-0 shrink-0 overflow-x-auto rounded-xl p-1 xl:flex-1">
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
                    ? "admin-active text-ink"
                    : "text-muted-ink hover:text-ink/80"
                }`}
              >
                {t.label}
                {count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      visibility === t.key
                        ? "bg-ink text-white"
                        : "bg-ivory text-muted-ink"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            value={source}
            options={SOURCE_OPTIONS}
            onChange={(v) => {
              setSource(v);
              setPage(1);
            }}
          />
          <FilterSelect
            value={images}
            options={IMAGE_OPTIONS}
            onChange={(v) => {
              setImages(v);
              setPage(1);
            }}
          />
          <FilterSelect
            value={status}
            options={STATUS_OPTIONS}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="admin-glass rounded-xl px-3 py-2.5 text-sm text-ink/80 outline-none focus:ring-2 focus:ring-gold/20"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative min-w-[200px] flex-1 lg:w-64 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Search name or SKU…"
              className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
            />
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {someSelected && (
        <div className="sticky top-2 z-10 mb-4">
          <div className="admin-card flex flex-col gap-3 rounded-xl p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-ink px-2 text-xs font-semibold text-white">
                {selectedIds.size}
              </span>
              <span className="text-sm font-medium text-ink/80">
                {selectedIds.size === 1 ? "product" : "products"} selected
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkPublish(true)}
                disabled={bulkBusy}
                className="admin-cta inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-medium disabled:opacity-60"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                Publish
              </button>
              <button
                type="button"
                onClick={() => handleBulkPublish(false)}
                disabled={bulkBusy}
                className="admin-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-medium text-ink/80 hover:bg-white disabled:opacity-60"
              >
                <EyeOff className="h-4 w-4" />
                Unpublish
              </button>
              <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
              <button
                type="button"
                onClick={() => handleBulkVisibility("PUBLIC")}
                disabled={bulkBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-ink disabled:opacity-60"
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
                className="admin-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-medium text-ink/80 hover:bg-white"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result summary + view switch */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs text-muted-ink">
          {!loading && rows.length > 0 && (
            <>
              <span className="font-semibold text-ink/80">{meta.total}</span>{" "}
              {meta.total === 1 ? "product" : "products"}
              {filtersActive && " matching filters"}
            </>
          )}
          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-2 font-medium text-gold hover:underline"
            >
              Clear filters
            </button>
          )}
        </span>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs text-muted-ink">
            <span className="hidden sm:inline">Rows</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="admin-glass cursor-pointer rounded-lg py-1.5 pl-2.5 pr-7 text-[12px] font-medium text-ink/80 outline-none focus:ring-2 focus:ring-gold/20"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </label>
          {someSelected && (
            <span className="text-xs font-medium text-gold">{selectedIds.size} selected</span>
          )}
          {view === "grid" && !loading && rows.length > 0 && (
            <button
              type="button"
              onClick={toggleAllOnPage}
              className="admin-glass inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-ink/80 hover:bg-ivory"
            >
              {allOnPageSelected ? <CheckSquare className="h-3.5 w-3.5 text-gold" /> : <Square className="h-3.5 w-3.5" />}
              {allOnPageSelected ? "Deselect page" : "Select page"}
            </button>
          )}
          <div className="admin-glass flex rounded-lg p-0.5" role="group" aria-label="View">
            {[
              { key: "list", icon: List, label: "List view" },
              { key: "grid", icon: LayoutGrid, label: "Grid view" },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setView(key)}
                aria-label={label}
                aria-pressed={view === key}
                title={label}
                className={`flex h-7 w-8 items-center justify-center rounded-md transition-colors ${
                  view === key ? "bg-ink text-white" : "text-muted-ink hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table (desktop) + cards (mobile) */}
      {loading ? (
        view === "grid" ? <GridSkeleton /> : <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState filtered={filtersActive} onClear={clearFilters} />
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5">
          {rows.map((r) => (
            <GridCard
              key={r.id}
              row={r}
              selected={selectedIds.has(r.id)}
              onSelect={() => toggleOne(r.id)}
              onVisibilityChange={(v) => handleRowVisibility(r.id, v)}
              onImageClick={() => setGalleryFor(r)}
              onEdit={() => setEditing(r)}
            />
          ))}
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="admin-card hidden overflow-hidden rounded-xl md:block">
            <div className="grid grid-cols-[44px_minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_100px_130px_110px_40px] gap-3 border-b border-line px-5 py-3 text-xs font-medium text-muted-ink/70">
              <button
                type="button"
                onClick={toggleAllOnPage}
                className="flex h-5 w-5 items-center justify-center text-muted-ink/70 hover:text-muted-ink"
                aria-label="Select all"
              >
                {allOnPageSelected ? (
                  <CheckSquare className="h-4 w-4" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
              </button>
              <span>Product</span>
              <span>Weight · Purity</span>
              <span>Category</span>
              <span>Active</span>
              <span>Visibility</span>
              <span className="text-right">Updated</span>
              <span />
            </div>
            {rows.map((r) => (
              <Row
                key={r.id}
                row={r}
                selected={selectedIds.has(r.id)}
                onSelect={() => toggleOne(r.id)}
                onVisibilityChange={(v) => handleRowVisibility(r.id, v)}
                onImageClick={() => setGalleryFor(r)}
                onEdit={() => setEditing(r)}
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
                onImageClick={() => setGalleryFor(r)}
                onEdit={() => setEditing(r)}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {!loading && rows.length > 0 && meta.totalPages > 1 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <span className="text-xs text-muted-ink">
            Showing{" "}
            <span className="font-medium text-ink/80">
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, meta.total)}
            </span>{" "}
            of <span className="font-medium text-ink/80">{meta.total}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/80 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-xs font-medium text-muted-ink">
              Page {page} of {meta.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page === meta.totalPages}
              className="admin-glass inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/80 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <ProductFormDialog
        product={editing}
        categories={categories}
        onClose={() => setEditing(null)}
        onSaved={handleSaved}
        onViewImages={(p) => {
          // Close the dialog first — the gallery modal can't sit above it.
          setEditing(null);
          setGalleryFor(p);
        }}
      />

      {galleryFor && (
        <ImageGalleryModal
          product={galleryFor}
          onClose={() => setGalleryFor(null)}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
function Thumb({ row, size, onImageClick }) {
  const box = size === "lg" ? "h-14 w-14" : "h-11 w-11";
  if (!row.image) {
    return (
      <Link
        to={mediaUploadHref(row)}
        title="No image — upload in Media Gallery"
        className={`${box} flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-gold-pale bg-ivory text-muted-ink/60 transition hover:border-gold hover:text-gold`}
      >
        <ImageOff className="h-4 w-4" />
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onImageClick}
      title={`View ${row.imageCount} image${row.imageCount === 1 ? "" : "s"}`}
      className={`group relative ${box} shrink-0 overflow-hidden rounded-xl bg-champagne/70 ring-1 ring-white transition hover:ring-2 hover:ring-gold-pale`}
    >
      <img src={cdnImg(row.image, 160)} alt={row.name} className="h-full w-full object-cover" />
      {row.imageCount > 1 && (
        <span className="absolute bottom-0.5 right-0.5 rounded bg-ink/70 px-1 text-[9px] font-semibold leading-tight text-white">
          {row.imageCount}
        </span>
      )}
    </button>
  );
}

function NameBlock({ row }) {
  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="truncate text-sm font-semibold text-ink">{row.name}</span>
        {row.isErp && <ErpChip />}
      </div>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-ink">
        <span className="font-mono">{row.sku}</span>
        {!row.image && <span className="text-gold">· No image</span>}
        {row.erpActive === false && <OutOfStockChip />}
      </div>
      {(row.isFeatured || row.isNewArrival || row.isBestSeller) && (
        <div className="mt-1 flex items-center gap-1 text-[10px] text-gold">
          <Sparkles className="h-3 w-3" />
          {[row.isFeatured && "Featured", row.isNewArrival && "New", row.isBestSeller && "Bestseller"]
            .filter(Boolean)
            .join(" · ")}
        </div>
      )}
    </div>
  );
}

function Specs({ row, inline }) {
  const v = row.firstVariant;
  const weight = fmtWeight(v?.grossWeight);
  const trade = row.isErp ? fmtTradeTerms(v?.tunch, v?.wastage) : null;
  const main = [weight, v?.purityName].filter(Boolean).join(" · ") || "—";
  if (inline) {
    return (
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-ink">
        <span className="font-medium text-ink/80">{main}</span>
        {trade && <span title="Tunch · wastage">· T/W {trade}</span>}
        {row.isErp && row.lastSyncedAt && (
          <span className="inline-flex items-center gap-0.5">
            · <RefreshCw className="h-2.5 w-2.5" /> synced {fmtRel(row.lastSyncedAt)}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="min-w-0 text-xs">
      <div className="truncate font-medium text-ink/80">{main}</div>
      {trade && (
        <div className="mt-0.5 truncate text-[11px] text-muted-ink" title="Tunch · wastage">
          T/W {trade}
        </div>
      )}
      {row.isErp && row.lastSyncedAt && (
        <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-ink/70">
          <RefreshCw className="h-2.5 w-2.5" /> synced {fmtRel(row.lastSyncedAt)}
        </div>
      )}
    </div>
  );
}

function OutOfStockChip() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-1.5 py-px text-[10px] font-semibold text-rose-600">
      <PackageX className="h-3 w-3" />
      Out of stock
    </span>
  );
}

function ActiveChip({ active }) {
  return active ? (
    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-600">
      <Eye className="h-3 w-3" />
      Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md border border-gold-pale bg-white px-2 py-0.5 text-[11px] font-medium text-muted-ink">
      <EyeOff className="h-3 w-3" />
      Unpublished
    </span>
  );
}

function Row({ row, selected, onSelect, onVisibilityChange, onImageClick, onEdit }) {
  return (
    <div
      className={`grid grid-cols-[44px_minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_100px_130px_110px_40px] items-center gap-3 border-b border-line px-5 py-3 transition ${
        selected
          ? "admin-active"
          : row.erpActive === false
            ? "bg-rose-50/50 hover:bg-rose-50"
            : "hover:bg-ivory"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex h-5 w-5 items-center justify-center text-muted-ink/70 hover:text-ink/80"
        aria-label="Select"
      >
        {selected ? (
          <CheckSquare className="h-4 w-4 text-gold" />
        ) : (
          <Square className="h-4 w-4" />
        )}
      </button>

      <div className="flex min-w-0 items-center gap-3">
        <Thumb row={row} onImageClick={onImageClick} />
        <NameBlock row={row} />
      </div>

      <Specs row={row} />

      <div className="truncate text-sm text-muted-ink">{row.category?.name || "—"}</div>

      <div>
        <ActiveChip active={row.isActive} />
      </div>

      <VisibilityToggle value={row.visibility} onChange={onVisibilityChange} />

      <div className="text-right text-xs text-muted-ink">{fmtRel(row.updatedAt)}</div>

      <button
        type="button"
        onClick={onEdit}
        title="Edit product"
        aria-label="Edit product"
        className="flex h-8 w-8 items-center justify-center justify-self-end rounded-lg text-muted-ink transition hover:bg-champagne hover:text-gold"
      >
        <Pencil className="h-4 w-4" />
      </button>
    </div>
  );
}

function MobileCard({ row, selected, onSelect, onVisibilityChange, onImageClick, onEdit }) {
  return (
    <div className={`admin-card rounded-xl p-4 ${selected ? "admin-active" : ""}`}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onSelect}
          className="mt-1 flex h-5 w-5 items-center justify-center text-muted-ink/70"
          aria-label="Select"
        >
          {selected ? <CheckSquare className="h-4 w-4 text-gold" /> : <Square className="h-4 w-4" />}
        </button>
        <Thumb row={row} size="lg" onImageClick={onImageClick} />
        <div className="min-w-0 flex-1">
          <NameBlock row={row} />
          <div className="mt-1">
            <Specs row={row} inline />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-ink">
            <span>{row.category?.name || "—"}</span>
            <span className="text-muted-ink/45">·</span>
            <span>updated {fmtRel(row.updatedAt)}</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <ActiveChip active={row.isActive} />
        <div className="flex items-center gap-2">
          <VisibilityToggle value={row.visibility} onChange={onVisibilityChange} />
          <button
            type="button"
            onClick={onEdit}
            className="admin-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-ink/80 hover:bg-ivory"
          >
            <Pencil className="h-3 w-3" /> Edit
          </button>
        </div>
      </div>
    </div>
  );
}

function GridCard({ row, selected, onSelect, onVisibilityChange, onImageClick, onEdit }) {
  const flags = [row.isFeatured && "Featured", row.isNewArrival && "New", row.isBestSeller && "Bestseller"].filter(Boolean);
  const v = row.firstVariant;
  const specs = [fmtWeight(v?.grossWeight), v?.purityName].filter(Boolean).join(" · ");
  const CatIcon = CATEGORY_ICON[row.category?.slug];
  return (
    <div
      className={`admin-card group flex flex-col overflow-hidden rounded-xl transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(27,22,17,0.35)] ${
        selected ? "ring-2 ring-gold" : ""
      }`}
    >
      {/* Image */}
      <div className="relative aspect-square bg-champagne/60">
        {row.image ? (
          <button
            type="button"
            onClick={onImageClick}
            title={`View ${row.imageCount} image${row.imageCount === 1 ? "" : "s"}`}
            className="block h-full w-full overflow-hidden"
          >
            <img
              src={cdnImg(row.image, 300)}
              alt={row.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ) : (
          <Link
            to={mediaUploadHref(row)}
            title="No image — upload in Media Gallery"
            className="group/add absolute inset-2.5 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gold-pale text-muted-ink/70 transition-colors hover:border-gold hover:bg-white/60 hover:text-gold"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gold shadow-sm ring-1 ring-line">
              {CatIcon ? <CatIcon className="h-5 w-5" /> : <ImageOff className="h-5 w-5" />}
            </span>
            <span className="text-[11.5px] font-medium">Add image</span>
          </Link>
        )}

        {/* Select */}
        <button
          type="button"
          onClick={onSelect}
          aria-label={selected ? "Deselect" : "Select"}
          className={`absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 shadow-sm backdrop-blur transition-opacity ${
            selected ? "text-gold opacity-100" : "text-muted-ink opacity-100 md:opacity-0 md:group-hover:opacity-100"
          }`}
        >
          {selected ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
        </button>

        {/* Chips */}
        <div className="pointer-events-none absolute right-2 top-2 flex flex-col items-end gap-1">
          {row.isErp && <ErpChip />}
          {row.image && row.imageCount > 1 && (
            <span className="rounded-md bg-ink/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {row.imageCount} photos
            </span>
          )}
        </div>
        {flags.length > 0 && (
          <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-gold backdrop-blur">
            <Sparkles className="h-3 w-3" />
            {flags.join(" · ")}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <div className="truncate text-[10.5px] font-medium uppercase tracking-[0.14em] text-gold">
          {row.category?.name || "Uncategorised"}
        </div>
        <button type="button" onClick={onEdit} className="mt-1 text-left" title="Edit product">
          <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink hover:text-gold">
            {row.name}
          </span>
        </button>
        <div className="mt-1 truncate font-mono text-[11px] text-muted-ink">{row.sku}</div>
        <div className="mt-1.5 truncate text-[12px] font-medium text-ink/80">{specs || "—"}</div>
        {row.erpActive === false && (
          <div className="mt-1.5">
            <OutOfStockChip />
          </div>
        )}

        {/* Footer pinned to the bottom so cards in a row line up */}
        <div className="mt-auto pt-3">
        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <ActiveChip active={row.isActive} />
            <VisibilityToggle value={row.visibility} onChange={onVisibilityChange} />
          </div>
          <button
            type="button"
            onClick={onEdit}
            title="Edit product"
            aria-label="Edit product"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-ink transition hover:bg-champagne hover:text-gold"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2 text-[10.5px] text-muted-ink/70">Updated {fmtRel(row.updatedAt)}</div>
        </div>
      </div>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="admin-card overflow-hidden rounded-xl">
          <div className="aspect-square animate-pulse bg-ivory" />
          <div className="space-y-2 p-3.5">
            <div className="h-2.5 w-1/3 animate-pulse rounded bg-ivory" />
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-ivory" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-ivory" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FilterSelect({ value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`admin-glass rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-gold/20 ${
        value ? "text-ink ring-1 ring-gold-pale" : "text-ink/80"
      }`}
    >
      {options.map((o) => (
        <option key={o.key || "all"} value={o.key}>
          {o.label}
        </option>
      ))}
    </select>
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
          ? "border-gold-bright bg-white text-gold hover:bg-ivory"
          : "border-gold bg-gradient-to-r from-gold-bright to-gold text-white"
      }`}
      title={isPublic ? "Visible to all visitors" : "Visible to logged-in retailers only"}
    >
      {isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
      {isPublic ? "Public" : "Trade only"}
    </button>
  );
}

function Kpi({ label, value, tone, icon: Icon, sub, onClick, active }) {
  const toneMap = {
    blue: { text: "text-gold", tile: "bg-champagne text-gold" },
    emerald: { text: "text-emerald-600", tile: "bg-emerald-100 text-emerald-600" },
    amber: { text: "text-gold", tile: "bg-champagne text-gold" },
    slate: { text: "text-ink", tile: "bg-champagne/70 text-muted-ink" },
    rose: { text: "text-rose-600", tile: "bg-rose-100 text-rose-600" },
  };
  const t = toneMap[tone] || toneMap.slate;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick ? { type: "button", onClick, "aria-pressed": Boolean(active) } : {})}
      className={`admin-card rounded-xl p-4 text-left sm:p-5 ${
        onClick ? "transition hover:ring-1 hover:ring-gold-pale" : ""
      } ${active ? "ring-2 ring-gold-pale" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
            {label}
          </div>
          <div className={`mt-2 text-2xl font-semibold sm:text-3xl ${t.text}`}>
            {value}
          </div>
          {sub && <div className="mt-1 truncate text-[11px] text-muted-ink">{sub}</div>}
        </div>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.tile}`}>
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>
    </Tag>
  );
}

function TableSkeleton() {
  return (
    <div className="admin-card overflow-hidden rounded-xl">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-line px-5 py-4">
          <div className="h-5 w-5 animate-pulse rounded bg-ivory" />
          <div className="h-11 w-11 animate-pulse rounded-xl bg-ivory" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-ivory" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-ivory" />
          </div>
          <div className="h-7 w-24 animate-pulse rounded bg-ivory" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ filtered, onClear }) {
  return (
    <div className="admin-card rounded-xl py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-champagne text-gold">
        <Package className="h-6 w-6" />
      </div>
      <div className="mt-3 text-sm font-semibold text-ink">
        {filtered ? "No products match these filters" : "No products"}
      </div>
      <div className="text-xs text-muted-ink">
        {filtered ? (
          <button type="button" onClick={onClear} className="font-medium text-gold hover:underline">
            Clear filters
          </button>
        ) : (
          <>
            Run an ERP sync from{" "}
            <Link to="/admin/erp-sync" className="font-medium text-gold hover:underline">
              ERP Sync
            </Link>
            , then refresh.
          </>
        )}
      </div>
    </div>
  );
}

function ImageGalleryModal({ product, onClose }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    adminProductApi
      .images(product.id)
      .then((d) => {
        if (!alive) return;
        setImages(d.images || []);
        setActive(0);
      })
      .catch((err) => {
        toast.error(err?.message || "Could not load images");
        if (alive) setImages([]);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [product.id]);

  const count = images.length;
  const go = useCallback(
    (delta) => setActive((i) => (count ? (i + delta + count) % count : 0)),
    [count]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const current = images[active];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="admin-card flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ink">{product.name}</div>
            <div className="mt-0.5 truncate font-mono text-[11px] text-muted-ink">
              {product.sku} · {count} image{count === 1 ? "" : "s"}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="admin-glass inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-muted-ink hover:bg-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-gold" />
            </div>
          ) : count === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2 text-muted-ink/70">
              <ImageOff className="h-8 w-8" />
              <span className="text-sm">No images for this product</span>
            </div>
          ) : (
            <>
              {/* Active image */}
              <div className="relative overflow-hidden rounded-xl bg-champagne/70 ring-1 ring-white">
                <img
                  src={cdnImg(current.imageUrl, 900)}
                  alt={current.altText || product.name}
                  className="mx-auto max-h-[55vh] w-auto object-contain"
                />
                {current.isPrimary && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-gold px-2 py-0.5 text-[11px] font-semibold text-white">
                    <Star className="h-3 w-3" />
                    Primary
                  </span>
                )}
                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      className="absolute left-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink/80 shadow hover:bg-white"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink/80 shadow hover:bg-white"
                      aria-label="Next"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-md bg-ink/70 px-2 py-0.5 text-[11px] font-medium text-white">
                      {active + 1} / {count}
                    </span>
                  </>
                )}
              </div>

              {/* Thumbnail strip */}
              {count > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActive(i)}
                      className={`relative h-16 w-16 overflow-hidden rounded-xl bg-champagne/70 ring-2 transition ${
                        i === active ? "ring-gold" : "ring-transparent hover:ring-gold-pale"
                      }`}
                    >
                      <img
                        src={cdnImg(img.imageUrl, 160)}
                        alt={img.altText || `${product.name} ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
