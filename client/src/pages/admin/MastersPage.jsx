import { useCallback, useEffect, useMemo, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import { toast } from "sonner";
import {
  Plus,
  Edit2,
  Palette,
  Gem,
  Sparkles,
  CalendarHeart,
  Search,
  Layers,
  CheckCircle2,
  Database,
  Package,
  Lock,
} from "lucide-react";
import PageHeader from "../../components/AdminLayout/PageHeader.jsx";
import ImageUpload from "../../components/AdminLayout/ImageUpload.jsx";
import { adminCatalogueApi, MASTER_TYPES } from "../../api/adminCatalogue";
import {
  Kpi,
  Tabs,
  StatusChip,
  ErpChip,
  Toggle,
  LoadingState,
  ErrorState,
  EmptyState,
  FormDialog,
} from "./catalogueUi.jsx";
import { errMsg, fmtNum, fmtRel, INPUT_CLS, LABEL_CLS, parseSort } from "./catalogueFormat.js";

// key = property in GET /masters; type = URL segment for POST/PATCH
const TABS = [
  { key: "purities", type: MASTER_TYPES.purities, label: "Purities", singular: "Purity", icon: Gem, usage: "variants" },
  { key: "metalColors", type: MASTER_TYPES.metalColors, label: "Metal colours", singular: "Metal colour", icon: Palette, usage: "variants" },
  { key: "stoneTypes", type: MASTER_TYPES.stoneTypes, label: "Stone types", singular: "Stone type", icon: Sparkles, usage: "variants" },
  { key: "occasions", type: MASTER_TYPES.occasions, label: "Occasions", singular: "Occasion", icon: CalendarHeart, usage: "products" },
];
const TAB_BY_KEY = Object.fromEntries(TABS.map((t) => [t.key, t]));
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export default function MastersPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("purities");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | row

  const load = useCallback(async () => {
    setError("");
    try {
      const d = await adminCatalogueApi.masters();
      setData(d || {});
    } catch (e) {
      setError(errMsg(e, "Failed to load masters"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const all = useMemo(() => TABS.flatMap((t) => data?.[t.key] || []), [data]);
  const counts = useMemo(
    () => Object.fromEntries(TABS.map((t) => [t.key, (data?.[t.key] || []).length])),
    [data],
  );
  const current = TAB_BY_KEY[tab];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...(data?.[tab] || [])]
      .filter((r) => !q || `${r.name} ${r.slug} ${r.hexCode || ""}`.toLowerCase().includes(q))
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name),
      );
  }, [data, tab, query]);

  const dash = (v) => (loading ? "—" : fmtNum(v));

  return (
    <div>
      <PageHeader
        title="Masters"
        subtitle="Lookups used by product variants and storefront filters. ERP-synced entries keep their ERP name."
        actions={
          <button
            type="button"
            onClick={() => setEditing("new")}
            disabled={loading || Boolean(error)}
            className="admin-cta flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Add {current.singular}
          </button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <Kpi label="Total entries" value={dash(all.length)} icon={Layers} tone="ink" />
        <Kpi label="Active" value={dash(all.filter((r) => r.isActive).length)} icon={CheckCircle2} tone="emerald" />
        <Kpi label="From ERP" value={dash(all.filter((r) => r.isErp).length)} icon={Database} />
        <Kpi label="In use" value={dash(all.filter((r) => r.usageCount > 0).length)} icon={Package} sub="entries linked to products" />
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col gap-3 mb-5 lg:flex-row lg:items-center">
        <Tabs
          tabs={TABS}
          value={tab}
          onChange={(k) => {
            setTab(k);
            setQuery("");
          }}
          counts={counts}
        />
        <div className="relative lg:w-64">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink/70" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${current.label.toLowerCase()}…`}
            className="admin-glass w-full rounded-xl py-2.5 pl-11 pr-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading masters…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => { setLoading(true); load(); }} />
      ) : (
        <div className="admin-card rounded-xl overflow-hidden">
          {rows.length === 0 ? (
            <EmptyState
              icon={current.icon}
              title={counts[tab] ? `No ${current.label.toLowerCase()} match` : `No ${current.label.toLowerCase()} yet`}
              hint={counts[tab] ? "Clear the search to see all entries." : `Add the first ${current.singular.toLowerCase()}.`}
            />
          ) : (
            <>
              {/* Desktop */}
              <div className="hidden md:block">
                <div className="grid grid-cols-[minmax(0,2.2fr)_1fr_0.6fr_0.8fr_0.8fr_0.5fr] gap-4 px-5 py-3 text-xs font-medium text-muted-ink/70 border-b border-line">
                  <span>Name</span>
                  <span className="text-right">Used by</span>
                  <span className="text-right">Order</span>
                  <span>Status</span>
                  <span>Updated</span>
                  <span className="text-right">Edit</span>
                </div>
                {rows.map((r) => (
                  <div
                    key={r.id}
                    className="grid grid-cols-[minmax(0,2.2fr)_1fr_0.6fr_0.8fr_0.8fr_0.5fr] items-center gap-4 px-5 py-3 border-b border-line last:border-b-0 hover:bg-ivory transition"
                  >
                    <NameCell r={r} tabKey={tab} icon={current.icon} />
                    <span className="text-right text-sm text-ink/80">
                      {fmtNum(r.usageCount)}{" "}
                      <span className="text-[11px] text-muted-ink">{current.usage}</span>
                    </span>
                    <span className="text-right text-sm text-muted-ink">{r.sortOrder ?? 0}</span>
                    <span><StatusChip active={r.isActive} /></span>
                    <span className="text-xs text-muted-ink">{fmtRel(r.updatedAt)}</span>
                    <span className="flex justify-end">
                      <EditBtn onClick={() => setEditing(r)} name={r.name} />
                    </span>
                  </div>
                ))}
              </div>

              {/* Mobile */}
              <div className="md:hidden">
                {rows.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 px-4 py-3 border-b border-line last:border-b-0">
                    <div className="min-w-0 flex-1">
                      <NameCell r={r} tabKey={tab} icon={current.icon} />
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-ink">
                        <StatusChip active={r.isActive} />
                        <span>{fmtNum(r.usageCount)} {current.usage}</span>
                        <span>· order {r.sortOrder ?? 0}</span>
                      </div>
                    </div>
                    <EditBtn onClick={() => setEditing(r)} name={r.name} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {editing && (
        <MasterDialog
          tab={current}
          row={editing === "new" ? null : editing}
          nextSort={(data?.[tab] || []).reduce((m, r) => Math.max(m, r.sortOrder ?? 0), 0) + 1}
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

function NameCell({ r, tabKey, icon: Icon }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      {tabKey === "metalColors" ? (
        <span
          className="h-9 w-9 shrink-0 rounded-xl border border-line"
          style={{ background: HEX_RE.test(r.hexCode || "") ? r.hexCode : "#faf6ef" }}
          title={r.hexCode || "No colour set"}
        />
      ) : r.imageUrl ? (
        <img src={cdnImg(r.imageUrl, 120)} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-xl border border-line object-cover" />
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-champagne text-gold">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ink truncate">{r.name}</span>
          {r.isErp && <ErpChip />}
        </div>
        <div className="text-[11px] text-muted-ink truncate">
          <span className="font-mono">{r.slug}</span>
          {tabKey === "metalColors" && r.hexCode ? ` · ${r.hexCode.toUpperCase()}` : ""}
        </div>
      </div>
    </div>
  );
}

function EditBtn({ onClick, name }) {
  return (
    <button
      type="button"
      title="Edit"
      aria-label={`Edit ${name}`}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-ink hover:bg-white hover:text-ink transition"
    >
      <Edit2 className="h-3.5 w-3.5" />
    </button>
  );
}

function MasterDialog({ tab, row, nextSort, onClose, onSaved }) {
  const isEdit = Boolean(row);
  const isErp = Boolean(row?.isErp);
  const isColor = tab.key === "metalColors";
  // Only stone types and occasions have an image column.
  const hasImage = tab.key === "stoneTypes" || tab.key === "occasions";
  const [name, setName] = useState(row?.name || "");
  const [hexCode, setHexCode] = useState(row?.hexCode || "");
  const [imageUrl, setImageUrl] = useState(row?.imageUrl || "");
  const [sortOrder, setSortOrder] = useState(String(row?.sortOrder ?? nextSort));
  const [isActive, setIsActive] = useState(row ? Boolean(row.isActive) : true);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const n = name.trim();
    if (!isErp && !n) return toast.error("Name is required");
    const so = parseSort(sortOrder);
    if (Number.isNaN(so)) return toast.error("Sort order must be a whole number 0–9999");
    const hex = hexCode.trim() ? hexCode.trim() : null;
    if (isColor && hex && !HEX_RE.test(hex)) return toast.error("Colour must be a hex code like #E6BE45");

    setSaving(true);
    try {
      if (isEdit) {
        const patch = {};
        if (!isErp && n !== row.name) patch.name = n;
        if (isColor && hex !== (row.hexCode ?? null)) patch.hexCode = hex;
        const img = imageUrl.trim() || null;
        if (hasImage && img !== (row.imageUrl ?? null)) patch.imageUrl = img;
        if (so !== undefined && so !== row.sortOrder) patch.sortOrder = so;
        if (isActive !== row.isActive) patch.isActive = isActive;
        if (!Object.keys(patch).length) {
          onClose();
          return;
        }
        await adminCatalogueApi.updateMaster(tab.type, row.id, patch);
        toast.success(`${tab.singular} updated`);
      } else {
        await adminCatalogueApi.createMaster(tab.type, {
          name: n,
          isActive,
          ...(isColor && hex ? { hexCode: hex } : {}),
          ...(hasImage && imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
          ...(so !== undefined ? { sortOrder: so } : {}),
        });
        toast.success(`${tab.singular} "${n}" added`);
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
      icon={tab.icon}
      title={isEdit ? `Edit ${tab.singular.toLowerCase()}: ${row.name}` : `Add ${tab.singular.toLowerCase()}`}
      description={
        isErp
          ? "Synced from the ERP — the name is managed there."
          : isEdit
            ? `Used by ${fmtNum(row.usageCount)} ${tab.usage}. Deactivate instead of deleting if it is no longer offered.`
            : "Appears in product forms and storefront filters once active."
      }
      onSubmit={submit}
      saving={saving}
      submitLabel={isEdit ? "Save changes" : `Add ${tab.singular.toLowerCase()}`}
    >
      <div>
        <div className="flex items-center justify-between">
          <label className={LABEL_CLS} htmlFor="mst-name">Name</label>
          {isErp && (
            <span className="flex items-center gap-1 text-[11px] text-muted-ink">
              <Lock className="h-3 w-3" /> Managed by ERP
            </span>
          )}
        </div>
        <input
          id="mst-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          readOnly={isErp}
          disabled={saving}
          autoFocus={!isErp}
          placeholder={isColor ? "e.g. Two-Tone" : tab.key === "purities" ? "e.g. 20K" : "e.g. Festive"}
          className={`${INPUT_CLS} ${isErp ? "cursor-not-allowed bg-ivory text-muted-ink" : ""}`}
        />
      </div>
      {isColor && (
        <div>
          <label className={LABEL_CLS} htmlFor="mst-hex">Colour (hex)</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              aria-label="Pick colour"
              value={HEX_RE.test(hexCode) ? hexCode : "#e6be45"}
              onChange={(e) => setHexCode(e.target.value.toUpperCase())}
              disabled={saving}
              className="mt-1.5 h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-line bg-white p-1"
            />
            <input
              id="mst-hex"
              value={hexCode}
              onChange={(e) => setHexCode(e.target.value)}
              placeholder="#E6BE45"
              maxLength={7}
              disabled={saving}
              className={`${INPUT_CLS} font-mono`}
            />
          </div>
        </div>
      )}
      {hasImage && (
        <ImageUpload
          label="Image"
          hint="Square · optional"
          value={imageUrl}
          onChange={setImageUrl}
          namePrefix={`${tab.type}-${row?.slug || name || "new"}`}
          aspect="aspect-[3/2]"
          disabled={saving}
        />
      )}
      <div className="grid grid-cols-2 gap-4 items-end">
        <div>
          <label className={LABEL_CLS} htmlFor="mst-sort">Sort order</label>
          <input
            id="mst-sort"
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
