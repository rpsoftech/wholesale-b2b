import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Plus, Scale, X } from "lucide-react";
import { toast } from "sonner";
import { publicCatalogueApi } from "../../api/publicCatalogue";
import { useBasket } from "../../context/BasketContext";
import ProductPlaceholder from "./ProductPlaceholder";
import { cdnImg } from "../../utils/cdnImage";

function fmtWt(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return null;
  return `${n.toFixed(2)}g`;
}

/**
 * Variant-select + qty + remark, then push to retailer basket.
 * Caller passes either a fully-loaded product (variants array) or just a slug —
 * if only slug is given we fetch the detail ourselves.
 */
export default function VariantPickerDialog({ slug, product: passedProduct, initialQuantity = 1, onClose }) {
  const { addItem } = useBasket();
  const [product, setProduct] = useState(passedProduct || null);
  const [loadingProduct, setLoadingProduct] = useState(!passedProduct);
  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState(() => Math.max(1, Math.round(Number(initialQuantity) || 1)));
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);

  // Fetch detail if only a slug was passed
  useEffect(() => {
    if (passedProduct || !slug) return;
    let active = true;
    setLoadingProduct(true);
    publicCatalogueApi
      .detail(slug)
      .then((d) => active && setProduct(d))
      .catch((err) => {
        if (!active) return;
        toast.error(err?.message || "Could not load product");
        onClose();
      })
      .finally(() => active && setLoadingProduct(false));
    return () => {
      active = false;
    };
  }, [slug, passedProduct, onClose]);

  // Pre-select first variant when product loads
  useEffect(() => {
    if (product?.variants?.length && !selected) {
      setSelected(product.variants[0]);
    }
  }, [product, selected]);

  // Esc to close + body lock
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, busy]);

  const handleAdd = async () => {
    if (!selected) {
      toast.error("Select a variant");
      return;
    }
    setBusy(true);
    try {
      await addItem({
        variantId: selected.id,
        quantity: qty,
        remark: remark.trim() || undefined, // blank → keep any remark already saved
      });
      onClose();
    } catch {
      // toast already handled by basket context
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !busy && onClose()}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white shadow-2xl ring-1 ring-line sm:rounded-xl"
      >
        <button
          type="button"
          onClick={() => !busy && onClose()}
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-muted-ink ring-1 ring-line transition-colors hover:text-gold hover:ring-gold"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {loadingProduct || !product ? (
          <VariantPickerSkeleton />
        ) : (
          <>
            <div className="flex gap-4 border-b border-line p-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-champagne ring-1 ring-line">
                {product.images?.[0]?.imageUrl ? (
                  <img
                    src={cdnImg(product.images[0].imageUrl, 160)}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ProductPlaceholder size="thumb" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="marcellus pr-10 text-[18px] leading-tight text-ink">
                  {product.name}
                </div>
                <div className="mt-0.5 truncate text-[12px] text-muted-ink">
                  {[product.sku, product.category?.name].filter(Boolean).join(" · ")}
                </div>
              </div>
            </div>

            <div className="space-y-5 p-5">
              {/* Variants */}
              <div>
                <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
                  {product.variants?.length === 1
                    ? "Piece"
                    : `Variant (${product.variants?.length || 0})`}
                </div>
                <div className="space-y-2">
                  {(product.variants || []).map((v) => {
                    const isSel = selected?.id === v.id;
                    const wt = fmtWt(v.grossWeight);
                    const net = fmtWt(v.netWeight);
                    const spec = [
                      v.metalColor?.name,
                      v.purity?.name,
                      net && net !== wt && `Net ${net}`,
                      v.stoneType?.name,
                      v.size && `Size ${v.size}`,
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelected(v)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                          isSel
                            ? "border-gold bg-gold-pale/40 ring-1 ring-gold"
                            : "border-line bg-white hover:border-gold"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13px] font-semibold text-ink">
                            {v.sku}
                          </div>
                          <div className="mt-0.5 truncate text-[11.5px] text-muted-ink">
                            {spec || product.category?.name || "Single piece"}
                          </div>
                        </div>
                        <div className="shrink-0 text-right text-[11.5px] text-muted-ink">
                          {wt && (
                            <div className="flex items-center justify-end gap-1">
                              <Scale className="h-3 w-3 text-gold" />
                              {wt}
                            </div>
                          )}
                          {v.certification && (
                            <div className="text-[10px] text-emerald-600">
                              {v.certification}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                  {(!product.variants || product.variants.length === 0) && (
                    <div className="rounded-xl border border-dashed border-line bg-ivory p-4 text-center text-[12px] text-muted-ink">
                      No variants available
                    </div>
                  )}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
                  Quantity
                </div>
                <div className="inline-flex items-center overflow-hidden rounded-full bg-white ring-1 ring-line">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-ivory hover:text-gold"
                    aria-label="Decrease"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(1, Math.min(999, parseInt(e.target.value, 10) || 1)))
                    }
                    className="w-14 border-x border-line bg-white py-2 text-center text-[14px] font-semibold text-ink outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(999, q + 1))}
                    className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-ivory hover:text-gold"
                    aria-label="Increase"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Remark */}
              <div>
                <label className="mb-2 block text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
                  Remark (optional)
                </label>
                <textarea
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Anything specific — size variation, finish, urgency…"
                  className="w-full resize-none rounded-xl border border-line bg-white px-3 py-2 text-[13px] text-ink placeholder:text-muted-ink/60 outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                />
              </div>
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-line bg-white p-4">
              <button
                type="button"
                onClick={() => !busy && onClose()}
                className="rounded-full border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-gold hover:text-gold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAdd}
                disabled={busy || !selected}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-ink-soft disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 text-gold-bright" />
                )}
                Add to enquiry
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

function VariantPickerSkeleton() {
  return (
    <>
      {/* Header: thumbnail + title placeholders */}
      <div className="flex gap-4 border-b border-line p-5">
        <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-champagne" />
        <div className="min-w-0 flex-1 space-y-2.5 pt-1">
          <div className="h-4 w-3/4 animate-pulse rounded bg-champagne" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-champagne/70" />
        </div>
      </div>

      <div className="space-y-5 p-5">
        {/* Variants */}
        <div>
          <div className="mb-2 h-3 w-24 animate-pulse rounded bg-champagne" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-champagne"
              />
            ))}
          </div>
        </div>

        {/* Quantity row placeholder */}
        <div>
          <div className="mb-2 h-3 w-20 animate-pulse rounded bg-champagne" />
          <div className="h-10 w-32 animate-pulse rounded-xl bg-champagne" />
        </div>

        {/* Remark placeholder */}
        <div>
          <div className="mb-2 h-3 w-32 animate-pulse rounded bg-champagne" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-champagne" />
        </div>
      </div>

      {/* Bottom action bar placeholder */}
      <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-line bg-white p-4">
        <div className="h-9 w-20 animate-pulse rounded-full bg-champagne" />
        <div className="h-9 w-36 animate-pulse rounded-full bg-gold-pale/60" />
      </div>
    </>
  );
}
