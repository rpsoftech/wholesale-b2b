import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  FolderTree,
  Package,
  CheckCircle2,
  Folders,
  Eye,
  ImageOff,
  ExternalLink,
  ArrowRight,
  Loader2,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import ImageUpload from "../../components/AdminLayout/ImageUpload.jsx";
import { adminCatalogueApi } from "../../api/adminCatalogue";
import {
  Kpi,
  Tabs,
  StatusChip,
  Toggle,
  LoadingState,
  ErrorState,
  EmptyState,
  Thumb,
  FormDialog,
} from "./catalogueUi.jsx";
import { errMsg, fmtNum, fmtRel, INPUT_CLS, LABEL_CLS, parseSort, optUrl, isValidUrl } from "./catalogueFormat.js";

const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

const SORTS = [
  { key: "order", label: "Sort order" },
  { key: "name", label: "Name A–Z" },
  { key: "products", label: "Most products" },
];

export default function CategoriesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("order");
  const [editing, setEditing] = useState(null); // null | "new" | row
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await adminCatalogueApi.categories();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(errMsg(e, "Failed to load categories"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      active: rows.filter((c) => c.isActive).length,
      inactive: rows.filter((c) => !c.isActive).length,
    }),
    [rows],
  );

  const totals = useMemo(
    () =>
      rows.reduce(
        (a, c) => ({
          products: a.products + (c.productCount || 0),
          live: a.live + (c.liveCount || 0),
          noImg: a.noImg + (c.withoutImages || 0),
        }),
        { products: 0, live: 0, noImg: 0 },
      ),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((c) => {
      if (tab === "active" && !c.isActive) return false;
      if (tab === "inactive" && c.isActive) return false;
      if (q && !`${c.name} ${c.slug} ${c.description || ""}`.toLowerCase().includes(q))
        return false;
      return true;
    });
    const byName = (a, b) => a.name.localeCompare(b.name);
    if (sort === "name") list.sort(byName);
    else if (sort === "products")
      list.sort((a, b) => (b.productCount || 0) - (a.productCount || 0) || byName(a, b));
    else list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || byName(a, b));
    return list;
  }, [rows, tab, query, sort]);

  const onDelete = async (c) => {
    if (
      !window.confirm(
        `Delete category "${c.name}"? Its storefront page /catalogue/${c.slug} will stop working.`,
      )
    )
      return;
    setDeletingId(c.id);
    try {
      await adminCatalogueApi.deleteCategory(c.id);
      toast.success(`Category "${c.name}" deleted`);
      setRows((prev) => prev.filter((x) => x.id !== c.id));
    } catch (e) {
      toast.error(errMsg(e, "Delete failed"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Storefront product taxonomy. Drives the catalogue filters and each /catalogue/<slug> page."
        actions={
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="admin-cta flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Plus className="h-4 w-4" /> New Category
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        <Kpi label="Categories" value={loading ? "—" : fmtNum(rows.length)} icon={Folders} tone="ink" />
        <Kpi label="Active" value={loading ? "—" : fmtNum(counts.active)} icon={CheckCircle2} tone="emerald" />
        <Kpi label="Products" value={loading ? "—" : fmtNum(totals.products)} icon={Package} />
        <Kpi label="Live" value={loading ? "—" : fmtNum(totals.live)} icon={Eye} sub="products on storefront" />
        <Kpi label="No images" value={loading ? "—" : fmtNum(totals.noImg)} icon={ImageOff} tone={totals.noImg ? "red" : "emerald"} sub="products to photograph" />
      </div>

      {/* Tabs + search + sort */}
      <div className="flex flex-col gap-3 mb-5 lg:flex-row lg:items-center">
        <Tabs tabs={TABS} value={tab} onChange={setTab} counts={counts} />
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64 lg:flex-initial">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories…"
              className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort"
            className="admin-glass rounded-xl px-3 py-2.5 text-sm text-ink/80 outline-none focus:ring-2 focus:ring-gold/20"
          >
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading categories…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => { setLoading(true); load(); }} />
      ) : (
        <div className="admin-card rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState
              icon={FolderTree}
              title={rows.length ? "No categories match" : "No categories yet"}
              hint={rows.length ? "Try a different tab or clear the search." : "Create the first category to organise products."}
            />
          ) : (
            <>
              {/* Desktop */}
              <div className="hidden md:block">
                <div className="grid grid-cols-[minmax(0,2.4fr)_0.8fr_0.8fr_0.9fr_0.6fr_0.8fr_minmax(0,2fr)] gap-4 px-5 py-3 text-xs font-medium text-muted-ink/70 border-b border-line">
                  <span>Category</span>
                  <span className="text-right">Products</span>
                  <span className="text-right">Live</span>
                  <span className="text-right">No image</span>
                  <span className="text-right">Order</span>
                  <span>Status</span>
                  <span className="text-right">Actions</span>
                </div>
                {filtered.map((c) => (
                  <div
                    key={c.id}
                    className="grid grid-cols-[minmax(0,2.4fr)_0.8fr_0.8fr_0.9fr_0.6fr_0.8fr_minmax(0,2fr)] items-center gap-4 px-5 py-3.5 border-b border-line last:border-b-0 hover:bg-ivory transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Thumb src={c.imageUrl} name={c.name} icon={FolderTree} />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink truncate">{c.name}</div>
                        <div className="text-[11px] text-muted-ink truncate">
                          <span className="font-mono">/{c.slug}</span>
                          {c.description ? ` · ${c.description}` : ""}
                        </div>
                      </div>
                    </div>
                    <span className="text-right text-sm font-medium text-ink/80">{fmtNum(c.productCount)}</span>
                    <span className="text-right text-sm text-ink/80">{fmtNum(c.liveCount)}</span>
                    <span className={`text-right text-sm ${c.withoutImages ? "text-red-600" : "text-muted-ink"}`}>
                      {fmtNum(c.withoutImages)}
                    </span>
                    <span className="text-right text-sm text-muted-ink">{c.sortOrder ?? 0}</span>
                    <span title={`Updated ${fmtRel(c.updatedAt)}`}>
                      <StatusChip active={c.isActive} />
                    </span>
                    <RowActions c={c} onEdit={() => setEditing(c)} onDelete={() => onDelete(c)} deleting={deletingId === c.id} />
                  </div>
                ))}
              </div>

              {/* Mobile */}
              <div className="md:hidden">
                {filtered.map((c) => (
                  <div key={c.id} className="px-4 py-3.5 border-b border-line last:border-b-0">
                    <div className="flex items-start gap-3">
                      <Thumb src={c.imageUrl} name={c.name} icon={FolderTree} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-ink truncate">{c.name}</span>
                          <StatusChip active={c.isActive} />
                        </div>
                        <div className="text-[11px] font-mono text-muted-ink truncate">/{c.slug}</div>
                        <div className="mt-1 text-[11px] text-muted-ink flex flex-wrap gap-x-2">
                          <span>{fmtNum(c.productCount)} products</span>
                          <span>· {fmtNum(c.liveCount)} live</span>
                          <span className={c.withoutImages ? "text-red-600" : ""}>· {fmtNum(c.withoutImages)} no image</span>
                          <span>· order {c.sortOrder ?? 0}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2.5">
                      <RowActions c={c} onEdit={() => setEditing(c)} onDelete={() => onDelete(c)} deleting={deletingId === c.id} mobile />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {editing && (
        <CategoryDialog
          category={editing === "new" ? null : editing}
          nextSort={rows.reduce((m, c) => Math.max(m, c.sortOrder ?? 0), 0) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function RowActions({ c, onEdit, onDelete, deleting, mobile }) {
  return (
    <div className={`flex items-center gap-1 ${mobile ? "justify-between" : "justify-end"}`}>
      <div className="flex items-center gap-3 mr-1">
        <Link
          to={`/admin/products?category=${encodeURIComponent(c.slug)}`}
          className="flex items-center gap-1 text-xs font-medium text-gold hover:underline whitespace-nowrap"
        >
          View products <ArrowRight className="h-3 w-3" />
        </Link>
        <a
          href={`/catalogue/${encodeURIComponent(c.slug)}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-xs font-medium text-muted-ink hover:text-gold whitespace-nowrap"
        >
          View on site <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          title="Edit"
          aria-label={`Edit ${c.name}`}
          onClick={onEdit}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-ink hover:bg-white hover:text-ink transition"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Delete"
          aria-label={`Delete ${c.name}`}
          onClick={onDelete}
          disabled={deleting}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600 hover:bg-white transition disabled:opacity-50"
        >
          {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}

function CategoryDialog({ category, nextSort, onClose, onSaved }) {
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.name || "");
  const [description, setDescription] = useState(category?.description || "");
  const [imageUrl, setImageUrl] = useState(category?.imageUrl || "");
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? nextSort));
  const [isActive, setIsActive] = useState(category ? Boolean(category.isActive) : true);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const n = name.trim();
    if (n.length < 2) return toast.error("Name must be at least 2 characters");
    const so = parseSort(sortOrder);
    if (Number.isNaN(so)) return toast.error("Sort order must be a whole number 0–9999");
    const img = optUrl(imageUrl);
    if (!isValidUrl(img)) return toast.error("Image URL must be a full http(s) link");

    const body = {
      name: n,
      description: description.trim() || null,
      imageUrl: img,
      isActive,
      ...(so !== undefined ? { sortOrder: so } : {}),
    };
    setSaving(true);
    try {
      if (isEdit) {
        // Send only what changed.
        const patch = {};
        if (body.name !== category.name) patch.name = body.name;
        if (body.description !== (category.description ?? null)) patch.description = body.description;
        if (body.imageUrl !== (category.imageUrl ?? null)) patch.imageUrl = body.imageUrl;
        if (body.isActive !== category.isActive) patch.isActive = body.isActive;
        if (so !== undefined && so !== category.sortOrder) patch.sortOrder = so;
        if (!Object.keys(patch).length) {
          onClose();
          return;
        }
        await adminCatalogueApi.updateCategory(category.id, patch);
        toast.success("Category updated");
      } else {
        await adminCatalogueApi.createCategory(body);
        toast.success(`Category "${n}" created`);
      }
      onSaved();
    } catch (e) {
      toast.error(errMsg(e, "Save failed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open
      onClose={onClose}
      icon={FolderTree}
      title={isEdit ? `Edit category: ${category.name}` : "New category"}
      description={
        isEdit
          ? `Public URL /catalogue/${category.slug} stays the same even if you rename it.`
          : "The storefront URL (slug) is generated from the name and never changes."
      }
      onSubmit={submit}
      saving={saving}
      submitLabel={isEdit ? "Save changes" : "Create category"}
    >
      <div>
        <label className={LABEL_CLS} htmlFor="cat-name">Name</label>
        <input
          id="cat-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Nose Pins"
          maxLength={60}
          disabled={saving}
          autoFocus
          className={INPUT_CLS}
        />
      </div>
      <div>
        <label className={LABEL_CLS} htmlFor="cat-desc">Description</label>
        <textarea
          id="cat-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional — shown on the category page"
          maxLength={500}
          rows={3}
          disabled={saving}
          className={`${INPUT_CLS} resize-none`}
        />
      </div>
      <ImageUpload
        label="Category image"
        hint="Square works best · used on the home rail"
        value={imageUrl}
        onChange={setImageUrl}
        namePrefix={`category-${category?.slug || name || "new"}`}
        aspect="aspect-[3/2]"
        disabled={saving}
      />
      <div className="grid grid-cols-2 gap-4 items-end">
        <div>
          <label className={LABEL_CLS} htmlFor="cat-sort">Sort order</label>
          <input
            id="cat-sort"
            type="number"
            min={0}
            max={9999}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            disabled={saving}
            className={INPUT_CLS}
          />
        </div>
        <div className="flex items-center justify-between gap-3 admin-glass rounded-xl px-4 py-2.5">
          <span className="text-sm text-ink/80">{isActive ? "Active" : "Inactive"}</span>
          <Toggle checked={isActive} onChange={setIsActive} disabled={saving} label="Active" />
        </div>
      </div>
    </FormDialog>
  );
}
