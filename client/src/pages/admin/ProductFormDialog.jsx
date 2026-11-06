import { useEffect, useMemo, useState } from "react";
import { cdnImg } from "../../utils/cdnImage";
import {
  Loader2,
  Lock,
  Globe,
  Package,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
  AlertTriangle,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { adminProductApi } from "../../api/adminProduct";
import ProductImageManager from "./ProductImageManager.jsx";
import {
  fmtNum,
  fmtRel,
  fmtTradeTerms,
  fmtWeight,
} from "./productFormat.js";

const SHORT_MAX = 300;
const DESC_MAX = 5000;

const initialForm = (p) => ({
  categoryId: p?.category?.id || "",
  shortDescription: p?.shortDescription || "",
  description: p?.description || "",
  visibility: p?.visibility || "PUBLIC",
  isActive: Boolean(p?.isActive),
  isFeatured: Boolean(p?.isFeatured),
  isNewArrival: Boolean(p?.isNewArrival),
  isBestSeller: Boolean(p?.isBestSeller),
});

/**
 * Edit a product's admin-owned fields. ERP-owned fields (name, SKU, weights,
 * purity, tunch, wastage) are shown read-only — the ERP sync overwrites them.
 * Images are uploaded right here (RP Gold CDN, linked by SKU).
 *
 * Props: product (admin list row) | null, categories [{id,name,isActive}],
 *        onClose(), onSaved(updatedRow)
 */
export default function ProductFormDialog({ product, categories = [], onClose, onSaved }) {
  const [form, setForm] = useState(() => initialForm(product));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) setForm(initialForm(product));
  }, [product]);

  const patch = useMemo(() => {
    if (!product) return {};
    const base = initialForm(product);
    const out = {};
    for (const key of Object.keys(base)) {
      if (form[key] === base[key]) continue;
      if (key === "categoryId") out.categoryId = form.categoryId || null;
      else if (key === "description" || key === "shortDescription")
        out[key] = form[key].trim() ? form[key].trim() : null;
      else out[key] = form[key];
    }
    return out;
  }, [form, product]);

  const dirty = Object.keys(patch).length > 0;
  const tooLong = form.shortDescription.length > SHORT_MAX || form.description.length > DESC_MAX;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!dirty || tooLong || saving) return;
    setSaving(true);
    try {
      const updated = await adminProductApi.update(product.id, patch);
      toast.success("Product updated");
      onSaved?.(updated);
      onClose();
    } catch (err) {
      toast.error(err?.message || "Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  if (!product) return null;

  const v = product.firstVariant;
  const isErp = product.isErp;
  const trade = fmtTradeTerms(v?.tunch, v?.wastage);

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="admin-card poppins flex max-h-[92vh] !w-[calc(100vw-2rem)] !max-w-3xl flex-col !gap-0 overflow-hidden !rounded-xl !p-0 sm:!max-w-3xl">
        {/* Header */}
        <div className="flex items-start gap-3 border-b border-line px-5 py-4 pr-14">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-champagne/70">
            {product.image ? (
              <img src={cdnImg(product.image, 120)} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-ink/45">
                <Package className="h-5 w-5" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <DialogTitle className="poppins truncate text-base font-semibold text-ink">
              {product.name}
            </DialogTitle>
            <DialogDescription className="poppins mt-1 flex flex-wrap items-center gap-1.5 text-xs font-normal text-muted-ink">
              <span className="font-mono">{product.sku}</span>
              {isErp && <ErpChip />}
              {isErp && product.erpActive === false && <RemovedChip />}
            </DialogDescription>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* ERP-owned (read-only) */}
          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <SectionLabel>{isErp ? "From ERP" : "Product details"}</SectionLabel>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-ink">
                {isErp ? (
                  <>
                    <RefreshCw className="h-3 w-3 text-gold" />
                    Managed by ERP — updates every 30 min
                    {product.lastSyncedAt && ` · synced ${fmtRel(product.lastSyncedAt)}`}
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Read-only here
                  </>
                )}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-ivory p-3 sm:grid-cols-4">
              <ReadOnly label="Name" value={product.name} wide />
              <ReadOnly label="SKU" value={product.sku} mono />
              <ReadOnly label="Type" value={product.productType} />
              <ReadOnly label="Gross wt" value={fmtWeight(v?.grossWeight)} />
              <ReadOnly label="Net wt" value={fmtWeight(v?.netWeight)} />
              <ReadOnly label="Purity" value={v?.purityName} />
              {isErp && <ReadOnly label="Tunch" value={fmtNum(v?.tunch, 2)} />}
              {isErp && (
                <ReadOnly
                  label="Wastage"
                  value={fmtNum(v?.wastage, 2) === null ? null : `${fmtNum(v?.wastage, 2)}%`}
                />
              )}
            </div>
            {isErp && trade && (
              <p className="mt-1.5 text-[11px] text-muted-ink">
                Trade terms (tunch · wastage): <span className="font-medium text-ink/80">{trade}</span> — shown only to KYC-approved retailers.
              </p>
            )}
            {isErp && product.erpActive === false && (
              <div className="mt-2 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                This piece is no longer in the ERP, so it is hidden from the storefront.
              </div>
            )}
          </section>

          {/* Images — uploaded to the RP Gold CDN, stored only in our DB */}
          <section>
            <div className="mb-2 flex items-center justify-between gap-2">
              <SectionLabel>Images</SectionLabel>
              <span className="text-[11px] text-muted-ink">First image is the cover · never changed by ERP sync</span>
            </div>
            <ProductImageManager
              product={product}
              onChange={(imgs) => onSaved?.({ id: product.id, ...imgs })}
            />
          </section>

          {/* Admin-owned (editable) */}
          <section className="space-y-4">
            <SectionLabel>Storefront</SectionLabel>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select
                  value={form.categoryId}
                  onChange={(e) => set("categoryId", e.target.value)}
                  className="admin-glass w-full rounded-xl px-4 py-3 text-sm text-ink/80 outline-none focus:ring-2 focus:ring-gold/20"
                >
                  <option value="">Uncategorised</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.isActive === false ? " (inactive)" : ""}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Visibility">
                <div className="grid grid-cols-2 gap-2">
                  <Segment
                    active={form.visibility === "PUBLIC"}
                    onClick={() => set("visibility", "PUBLIC")}
                    icon={Globe}
                    label="Public"
                  />
                  <Segment
                    active={form.visibility === "RETAILERS_ONLY"}
                    onClick={() => set("visibility", "RETAILERS_ONLY")}
                    icon={Lock}
                    label="Trade only"
                  />
                </div>
              </Field>
            </div>

            <Field
              label="Short description"
              counter={`${form.shortDescription.length}/${SHORT_MAX}`}
              error={form.shortDescription.length > SHORT_MAX}
            >
              <input
                value={form.shortDescription}
                onChange={(e) => set("shortDescription", e.target.value)}
                placeholder="One line shown on product cards"
                className="admin-glass w-full rounded-xl px-4 py-3 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
              />
            </Field>

            <Field
              label="Description"
              counter={`${form.description.length}/${DESC_MAX}`}
              error={form.description.length > DESC_MAX}
            >
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={5}
                placeholder="Design details, occasion, finish… (the ERP provides none)"
                className="admin-glass w-full resize-y rounded-xl px-4 py-3 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20"
              />
            </Field>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <ToggleRow
                icon={Eye}
                label="Published"
                help={isErp && product.erpActive === false ? "Removed from ERP — stays hidden" : "Visible on the website"}
                value={form.isActive}
                onChange={(val) => set("isActive", val)}
              />
              <ToggleRow
                icon={Star}
                label="Featured"
                help="Highlighted on the home page"
                value={form.isFeatured}
                onChange={(val) => set("isFeatured", val)}
              />
              <ToggleRow
                icon={Sparkles}
                label="New arrival"
                help="Appears under New Arrivals"
                value={form.isNewArrival}
                onChange={(val) => set("isNewArrival", val)}
              />
              <ToggleRow
                icon={TrendingUp}
                label="Bestseller"
                help="Appears under Bestsellers"
                value={form.isBestSeller}
                onChange={(val) => set("isBestSeller", val)}
              />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="admin-glass rounded-xl px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-ivory disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!dirty || tooLong || saving}
            className="admin-cta inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ErpChip() {
  return (
    <span className="inline-flex items-center rounded-md border border-gold-bright bg-white px-1.5 py-px text-[10px] font-semibold tracking-wide text-gold">
      ERP
    </span>
  );
}

export function RemovedChip() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-1.5 py-px text-[10px] font-medium text-red-600">
      Removed from ERP
    </span>
  );
}

function SectionLabel({ children }) {
  return (
    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
      {children}
    </div>
  );
}

function ReadOnly({ label, value, mono, wide }) {
  return (
    <div className={`min-w-0 rounded-lg bg-white px-3 py-2 ${wide ? "col-span-2" : ""}`}>
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-ink/70">{label}</div>
      <div
        className={`mt-0.5 truncate text-sm ${value ? "text-ink" : "text-muted-ink/60"} ${mono ? "font-mono" : ""}`}
        title={value || ""}
      >
        {value || "—"}
      </div>
    </div>
  );
}

function Field({ label, counter, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-ink/80">
        {label}
        {counter && (
          <span className={`text-[11px] font-normal ${error ? "text-red-600" : "text-muted-ink/70"}`}>
            {counter}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

function Segment({ active, onClick, icon: Icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-sm font-medium transition ${
        active ? "admin-active border-gold-pale text-ink" : "border-line bg-white text-muted-ink hover:bg-ivory"
      }`}
    >
      <Icon className={`h-4 w-4 ${active ? "text-gold" : ""}`} />
      {label}
    </button>
  );
}

function ToggleRow({ icon: Icon, label, help, value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
        value ? "border-gold-pale bg-champagne/60" : "border-line bg-white hover:bg-ivory"
      }`}
      aria-pressed={value}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-champagne text-gold">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-ink">{label}</div>
        <div className="truncate text-[11px] text-muted-ink">{help}</div>
      </div>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
          value ? "bg-ink" : "bg-line"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition ${
            value ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}
