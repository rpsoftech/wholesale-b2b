import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Scale } from "lucide-react";
import AddToEnquiryButton from "./AddToEnquiryButton";
import { useSiteSettings } from "../../context/SiteSettingsContext";

// Accepts the publicCatalogueApi product shape:
//   { id, sku, slug, name, image, altText, isFeatured, isNewArrival, isBestSeller,
//     category: { name }, variantCount, firstVariant: { grossWeight, purityName, ... } }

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

export default function CatalogueProductCard({ product }) {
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
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      {/* Image tile */}
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-100 transition-shadow duration-300 group-hover:shadow-[0_18px_38px_-16px_rgba(15,23,42,0.35)]">
        <Link
          to={detailHref}
          aria-label={`View ${product.name} details`}
          className="block h-full w-full"
        >
          {product.image && (
            <img
              src={product.image}
              alt={product.altText || product.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
        </Link>

        {badge && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-amber-700 shadow-sm backdrop-blur">
            {badge}
          </span>
        )}

        <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1">
          {product.visibility === "RETAILERS_ONLY" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-amber-200 backdrop-blur">
              Trade only
            </span>
          )}
          {product.variantCount > 1 && (
            <span className="rounded-full bg-slate-900/85 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur">
              {product.variantCount} variants
            </span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="px-0.5 pt-2.5">
        <Link to={detailHref} className="block">
          <h3 className="marcellus line-clamp-1 text-[15px] leading-snug text-slate-900 transition-colors group-hover:text-amber-800">
            {product.name}
          </h3>
        </Link>
        <div className="mt-0.5 truncate text-[11.5px] text-slate-400">
          {product.sku}
          {product.category?.name && (
            <>
              <span className="mx-1 text-slate-300">·</span>
              {product.category.name}
            </>
          )}
        </div>

        {(weight || purity) && (
          <div className="mt-2 flex items-stretch divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 text-[11px] text-slate-600">
            <span className="flex flex-1 items-center justify-center gap-1 py-1.5">
              <Scale className="h-3 w-3 text-slate-400" />
              <span className="font-medium">{weight || "—"}</span>
            </span>
            <span className="flex flex-1 items-center justify-center gap-1.5 py-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600" />
              <span className="font-semibold text-slate-700">{purity || "—"}</span>
            </span>
          </div>
        )}

        {/* Action */}
        <div className="mt-2.5">
          <AddToEnquiryButton
            slug={product.slug || product.sku}
            fallbackWhatsappLink={fallbackWa}
            variant="primary"
          />
        </div>
      </div>
    </motion.div>
  );
}
