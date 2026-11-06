import { useCallback, useEffect, useMemo, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Layers,
  CheckCircle2,
  Package,
  Database,
  Calendar,
  EyeOff,
  Loader2,
  Lock,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import ImageUpload from "../../components/AdminLayout/ImageUpload.jsx";
import { adminCatalogueApi } from "../../api/adminCatalogue";
import {
  Kpi,
  Tabs,
  StatusChip,
  ErpChip,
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
  { key: "live", label: "Live" },
  { key: "hidden", label: "Hidden" },
];

export default function CollectionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | row
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await adminCatalogueApi.collections();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(errMsg(e, "Failed to load collections"));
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
      live: rows.filter((c) => c.isActive).length,
      hidden: rows.filter((c) => !c.isActive).length,
    }),
    [rows],
  );
  const erpCount = rows.filter((c) => c.isErp).length;
  const totalProducts = rows.reduce((s, c) => s + (c.productCount || 0), 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((c) => {
        if (tab === "live" && !c.isActive) return false;
        if (tab === "hidden" && c.isActive) return false;
        if (q && !`${c.name} ${c.slug} ${c.description || ""}`.toLowerCase().includes(q))
          return false;
        return true;
      })
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
          (b.productCount || 0) - (a.productCount || 0) ||
          a.name.localeCompare(b.name),
      );
  }, [rows, tab, query]);

  const onDelete = async (c) => {
    if (!window.confirm(`Delete collection "${c.name}"? This cannot be undone.`)) return;
    setDeletingId(c.id);
    try {
      await adminCatalogueApi.deleteCollection(c.id);
      toast.success(`Collection "${c.name}" deleted`);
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
        title="Collections"
        subtitle="Product groupings. ERP collections sync automatically; you can add your own and curate descriptions and artwork."
        actions={
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="admin-cta flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Plus className="h-4 w-4" /> New Collection
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="Collections" value={loading ? "—" : fmtNum(rows.length)} icon={Layers} tone="ink" />
        <Kpi label="Live" value={loading ? "—" : fmtNum(counts.live)} icon={CheckCircle2} tone="emerald" />
        <Kpi label="From ERP" value={loading ? "—" : fmtNum(erpCount)} icon={Database} sub={loading ? "" : `${fmtNum(rows.length - erpCount)} manual`} />
        <Kpi label="Products linked" value={loading ? "—" : fmtNum(totalProducts)} icon={Package} />
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col gap-3 mb-5 lg:flex-row lg:items-center">
        <Tabs tabs={TABS} value={tab} onChange={setTab} counts={counts} />
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search collections…"
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading collections…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => { setLoading(true); load(); }} />
      ) : filtered.length === 0 ? (
        <div className="admin-card rounded-xl">
          <EmptyState
            icon={Layers}
            title={rows.length ? "No collections match" : "No collections yet"}
            hint={rows.length ? "Try a different tab or clear the search." : "Run an ERP sync or create a collection."}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <CollectionCard
              key={c.id}
              c={c}
              onEdit={() => setEditing(c)}
              onDelete={() => onDelete(c)}
              deleting={deletingId === c.id}
            />
          ))}
        </div>
      )}

      {editing && (
        <CollectionDialog
          collection={editing === "new" ? null : editing}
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

function CollectionCard({ c, onEdit, onDelete, deleting }) {
  const canDelete = !c.isErp && !c.productCount;
  const deleteHint = c.isErp
    ? "ERP collections can't be deleted here"
    : c.productCount
      ? "Move its products out before deleting"
      : "Delete";

  return (
    <div className="admin-card rounded-xl overflow-hidden flex flex-col">
      {/* Cover */}
      <div className="relative h-28 border-b border-line bg-ivory flex items-center justify-center overflow-hidden">
        {c.bannerImage ? (
          <img src={cdnImg(c.bannerImage, 700)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Thumb src={c.imageUrl} name={c.name} icon={Layers} size="h-14 w-14" />
        )}
        <div className="absolute left-3 top-3 flex h-6 items-center rounded-md bg-white/90 border border-line px-2 text-[11px] font-semibold text-muted-ink">
          #{String(c.sortOrder ?? 0).padStart(2, "0")}
        </div>
        {c.isErp && (
          <div className="absolute right-3 top-3">
            <ErpChip />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-ink truncate">{c.name}</div>
            <div className="mt-0.5 font-mono text-[11px] text-muted-ink truncate">/{c.slug}</div>
          </div>
          <StatusChip active={c.isActive} activeLabel="Live" inactiveLabel="Hidden" />
        </div>

        <p className="mt-3 text-xs text-muted-ink line-clamp-2 min-h-[2rem]">
          {c.description || <span className="text-muted-ink/60 italic">No description</span>}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="admin-glass rounded-xl px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-ink/70">
              <Package className="h-3 w-3" /> Products
            </div>
            <div className="mt-0.5 text-sm font-semibold text-ink">
              {fmtNum(c.productCount)}
              <span className="ml-1 text-[11px] font-normal text-muted-ink">({fmtNum(c.liveCount)} live)</span>
            </div>
          </div>
          <div className="admin-glass rounded-xl px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-ink/70">
              <Calendar className="h-3 w-3" /> {c.isErp ? "Synced" : "Updated"}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-ink truncate">
              {fmtRel(c.isErp ? c.lastSyncedAt || c.updatedAt : c.updatedAt)}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-line flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] text-muted-ink">
            {c.isErp ? (
              <>
                <Lock className="h-3 w-3" /> Name managed by ERP
              </>
            ) : !c.isActive ? (
              <>
                <EyeOff className="h-3 w-3" /> Hidden from storefront
              </>
            ) : (
              "Manual collection"
            )}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Edit"
              aria-label={`Edit ${c.name}`}
              onClick={onEdit}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-ink hover:bg-ivory hover:text-ink transition"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title={deleteHint}
              aria-label={`Delete ${c.name}`}
              onClick={onDelete}
              disabled={!canDelete || deleting}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600 hover:bg-ivory transition disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CollectionDialog({ collection, onClose, onSaved }) {
  const isEdit = Boolean(collection);
  const isErp = Boolean(collection?.isErp);
  const [name, setName] = useState(collection?.name || "");
  const [description, setDescription] = useState(collection?.description || "");
  const [imageUrl, setImageUrl] = useState(collection?.imageUrl || "");
  const [bannerImage, setBannerImage] = useState(collection?.bannerImage || "");
  const [sortOrder, setSortOrder] = useState(String(collection?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(collection ? Boolean(collection.isActive) : true);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const n = name.trim();
    if (!isErp && n.length < 2) return toast.error("Name must be at least 2 characters");
    const so = parseSort(sortOrder);
    if (Number.isNaN(so)) return toast.error("Sort order must be a whole number 0–9999");
    const img = optUrl(imageUrl);
    const banner = optUrl(bannerImage);
    if (!isValidUrl(img)) return toast.error("Image URL must be a full http(s) link");
    if (!isValidUrl(banner)) return toast.error("Banner URL must be a full http(s) link");

    setSaving(true);
    try {
      if (isEdit) {
        const patch = {};
        if (!isErp && n !== collection.name) patch.name = n;
        const desc = description.trim() || null;
        if (desc !== (collection.description ?? null)) patch.description = desc;
        if (img !== (collection.imageUrl ?? null)) patch.imageUrl = img;
        if (banner !== (collection.bannerImage ?? null)) patch.bannerImage = banner;
        if (so !== undefined && so !== collection.sortOrder) patch.sortOrder = so;
        if (isActive !== collection.isActive) patch.isActive = isActive;
        if (!Object.keys(patch).length) {
          onClose();
          return;
        }
        await adminCatalogueApi.updateCollection(collection.id, patch);
        toast.success("Collection updated");
      } else {
        await adminCatalogueApi.createCollection({
          name: n,
          description: description.trim() || null,
          imageUrl: img,
          bannerImage: banner,
          isActive,
          ...(so !== undefined ? { sortOrder: so } : {}),
        });
        toast.success(`Collection "${n}" created`);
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
      icon={Layers}
      title={isEdit ? `Edit collection: ${collection.name}` : "New collection"}
      description={
        isErp
          ? "Synced from the ERP — the name is managed there. You can curate everything else."
          : "A manual collection you curate. The slug is generated from the name."
      }
      onSubmit={submit}
      saving={saving}
      submitLabel={isEdit ? "Save changes" : "Create collection"}
    >
      <div>
        <div className="flex items-center justify-between">
          <label className={LABEL_CLS} htmlFor="col-name">Name</label>
          {isErp && (
            <span className="flex items-center gap-1 text-[11px] text-muted-ink">
              <Lock className="h-3 w-3" /> Managed by ERP
            </span>
          )}
        </div>
        <input
          id="col-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Wedding Edit"
          maxLength={60}
          readOnly={isErp}
          disabled={saving}
          autoFocus={!isErp}
          className={`${INPUT_CLS} ${isErp ? "cursor-not-allowed bg-ivory text-muted-ink" : ""}`}
        />
      </div>
      <div>
        <label className={LABEL_CLS} htmlFor="col-desc">Description</label>
        <textarea
          id="col-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional"
          maxLength={500}
          rows={3}
          disabled={saving}
          className={`${INPUT_CLS} resize-none`}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ImageUpload
          label="Card image"
          hint="Square"
          value={imageUrl}
          onChange={setImageUrl}
          namePrefix={`collection-${collection?.slug || name || "new"}`}
          aspect="aspect-square"
          disabled={saving}
        />
        <ImageUpload
          label="Banner"
          hint="Wide, 16:9"
          value={bannerImage}
          onChange={setBannerImage}
          namePrefix={`collection-banner-${collection?.slug || name || "new"}`}
          aspect="aspect-video"
          disabled={saving}
        />
      </div>
      <div className="grid grid-cols-2 gap-4 items-end">
        <div>
          <label className={LABEL_CLS} htmlFor="col-sort">Sort order</label>
          <input
            id="col-sort"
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
          <span className="text-sm text-ink/80">{isActive ? "Live" : "Hidden"}</span>
          <Toggle checked={isActive} onChange={setIsActive} disabled={saving} label="Live" />
        </div>
      </div>
    </FormDialog>
  );
}
