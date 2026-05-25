import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import AddToEnquiryButton from "./AddToEnquiryButton";
import { useSiteSettings } from "../../context/SiteSettingsContext";

function badgeOf(product) {
  if (product.isNewArrival) return "New Arrival";
  if (product.isBestSeller) return "Bestseller";
  if (product.isFeatured) return "Featured";
  return null;
}

function fmtWeight(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return null;
  return `${n.toFixed(2)}g`;
}

export default function CompactListCard({ product }) {
  const { waLink } = useSiteSettings();
  const badge = badgeOf(product);
  const fv = product.firstVariant;
  const weight = fmtWeight(fv?.grossWeight);
  const purity = fv?.purityName;
  const detailHref = `/catalogue/${product.slug || product.sku}`;
  const fallbackWa = waLink(
    `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-all duration-300 hover:ring-amber-300 hover:shadow-[0_18px_40px_-24px_rgba(120,80,10,0.4)]"
    >
      <div className="flex items-stretch gap-3 p-3 sm:gap-5 sm:p-4">
        {/* Image */}
        <Link
          to={detailHref}
          aria-label={`View ${product.name} details`}
          className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-40 lg:w-44"
        >
          {product.image && (
            <img
              src={product.image}
              alt={product.altText || product.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
            />
          )}
          {badge && (
            <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-amber-700 shadow-sm backdrop-blur">
              {badge}
            </span>
          )}
          {product.visibility === "RETAILERS_ONLY" && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-slate-900/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-amber-200 backdrop-blur">
              Trade
            </span>
          )}
        </Link>

        {/* Content + actions */}
        <div className="flex min-w-0 flex-1 flex-col gap-2 py-0.5 sm:flex-row sm:items-stretch sm:gap-4">
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700">
              {purity ? `${purity} · ` : ""}
              {product.category?.name || "—"}
            </div>

            <Link to={detailHref} className="mt-1 block">
              <h3 className="marcellus line-clamp-1 text-[17px] leading-tight text-slate-900 transition-colors group-hover:text-amber-800 sm:text-xl">
                {product.name}
              </h3>
            </Link>

            <div className="mt-1.5 flex items-center gap-2 text-[12px] text-slate-500">
              <span className="font-mono">{product.sku}</span>
              <span className="hidden text-slate-300 sm:inline">·</span>
              <span className="hidden items-center gap-1 text-emerald-700 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" />
                <span className="font-medium">BIS Hallmark</span>
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {weight && (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">
                  {weight}
                </span>
              )}
              {product.variantCount > 1 && (
                <span className="hidden rounded-md border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600 sm:inline-block">
                  {product.variantCount} variants
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-stretch justify-end gap-2 sm:w-44 sm:flex-col sm:justify-center sm:border-l sm:border-slate-100 sm:pl-4 lg:w-48">
            <div className="hidden text-right sm:block">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Trade rate
              </div>
              <div className="marcellus mt-0.5 text-[15px] text-slate-900">
                On enquiry
              </div>
            </div>

            <div className="flex-1 sm:flex-none">
              <AddToEnquiryButton
                slug={product.slug || product.sku}
                fallbackWhatsappLink={fallbackWa}
                variant="primary"
                className="!w-full"
              />
            </div>

            <Link
              to={detailHref}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-700 transition-colors hover:border-amber-300 hover:text-amber-700 sm:flex-none sm:w-full"
            >
              <span className="whitespace-nowrap">View details</span>
              <ArrowRight className="hidden h-3 w-3 sm:inline" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
