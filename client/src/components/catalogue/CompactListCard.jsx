import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import AddToEnquiryButton from "./AddToEnquiryButton";
import ProductPlaceholder from "./ProductPlaceholder";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { cdnImg } from "../../utils/cdnImage";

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
  const outOfStock = product.available === false;
  const fv = product.firstVariant;
  const weight = fmtWeight(fv?.grossWeight);
  const net = fmtWeight(fv?.netWeight);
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
      className="group overflow-hidden rounded-xl bg-white ring-1 ring-line transition-all duration-300 hover:ring-gold/60 hover:shadow-[0_18px_38px_-16px_rgba(27,22,17,0.25)]"
    >
      <div className="flex items-stretch gap-3 p-3 sm:gap-5 sm:p-4">
        {/* Image */}
        <Link
          to={detailHref}
          aria-label={`View ${product.name} details`}
          className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-champagne sm:w-40 lg:w-44"
        >
          {product.image ? (
            <img
              src={cdnImg(product.image, 360)}
              alt={product.altText || product.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <ProductPlaceholder size="thumb" />
          )}
          {badge && (
            <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-gold shadow-sm backdrop-blur">
              {badge}
            </span>
          )}
          {product.visibility === "RETAILERS_ONLY" && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-ink/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-gold-pale backdrop-blur">
              Trade
            </span>
          )}
          {outOfStock && (
            <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
              Out of stock
            </span>
          )}
        </Link>

        {/* Content + actions */}
        <div className="flex min-w-0 flex-1 flex-col gap-2 py-0.5 sm:flex-row sm:items-stretch sm:gap-4">
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <div className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
              {[purity, product.category?.name].filter(Boolean).join(" · ") || "RP Gold"}
            </div>

            <Link to={detailHref} className="mt-1 block">
              <h3 className="marcellus line-clamp-1 text-[17px] leading-tight text-ink transition-colors group-hover:text-gold sm:text-xl">
                {product.name}
              </h3>
            </Link>

            <div className="mt-1 truncate text-[12.5px] font-semibold tracking-[0.08em] text-ink/80">
              {product.sku}
            </div>

            {(weight || (net && net !== weight) || product.variantCount > 1) && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {weight && (
                  <span className="rounded-full bg-gold-pale/40 px-2 py-0.5 text-[10.5px] font-semibold text-gold">
                    {weight}
                  </span>
                )}
                {net && net !== weight && (
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10.5px] font-semibold text-muted-ink">
                    Net {net}
                  </span>
                )}
                {product.variantCount > 1 && (
                  <span className="hidden rounded-full border border-line px-2 py-0.5 text-[10.5px] font-semibold text-muted-ink sm:inline-block">
                    {product.variantCount} variants
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-stretch justify-end gap-2 sm:w-44 sm:flex-col sm:justify-center sm:border-l sm:border-line sm:pl-4 lg:w-48">
            <div className="hidden text-right sm:block">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70">
                Trade rate
              </div>
              <div className="marcellus mt-0.5 text-[15px] text-ink">
                On enquiry
              </div>
            </div>

            <div className="flex-1 sm:flex-none">
              <AddToEnquiryButton
                slug={product.slug || product.sku}
                quickVariantId={product.firstVariant?.id}
                variantCount={product.variantCount}
                fallbackWhatsappLink={fallbackWa}
                outOfStock={outOfStock}
                variant="primary"
                className="!w-full"
              />
            </div>

            <Link
              to={detailHref}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 text-[12px] font-medium text-ink transition-colors hover:border-gold hover:text-gold sm:flex-none sm:w-full"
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
