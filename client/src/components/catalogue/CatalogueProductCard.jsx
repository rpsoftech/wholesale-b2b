import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Scale } from "lucide-react";
import AddToEnquiryButton from "./AddToEnquiryButton";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import ProductPlaceholder from "./ProductPlaceholder";
import { cdnImg } from "../../utils/cdnImage";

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
  return `${n.toFixed(2)} g`;
}

export default function CatalogueProductCard({ product }) {
  const { waLink } = useSiteSettings();
  // CDN images can fail (timeouts, deleted files) — show a branded tile
  // instead of the browser's broken-image icon and overflowing alt text.
  const [imgFailed, setImgFailed] = useState(false);
  // Slow/hung CDN requests never fire onError, so the placeholder sits under
  // the photo until it has actually loaded, then the photo fades in on top.
  const [imgLoaded, setImgLoaded] = useState(false);
  const badge = badgeOf(product);
  const outOfStock = product.available === false;
  const fv = product.firstVariant;
  const weight = fmtWeight(fv?.grossWeight);
  const purity = fv?.purityName;

  const detailHref = `/catalogue/${product.slug || product.sku}`;
  const fallbackWa = waLink(
    `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`
  );

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      {/* Image tile */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-champagne transition-shadow duration-500 group-hover:shadow-[0_28px_50px_-24px_rgba(27,22,17,0.4)]">
        <Link
          to={detailHref}
          aria-label={`View ${product.name} details`}
          className="block h-full w-full"
        >
          {(!product.image || imgFailed || !imgLoaded) && (
            <ProductPlaceholder category={product.category?.name} sku={product.sku} />
          )}
          {product.image && !imgFailed && (
            <img
              src={cdnImg(product.image, 640)}
              alt={product.altText || product.name}
              loading="lazy"
              decoding="async"
              draggable={false}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={`${imgLoaded ? "opacity-100" : "opacity-0"} ${outOfStock ? "grayscale-[0.4]" : ""} absolute inset-0 h-full w-full object-cover object-center transition-[opacity,transform] duration-[900ms] ease-out group-hover:scale-[1.06]`}
            />
          )}
          {/* Soft floor shade so the hover action reads on light photos */}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/35 to-transparent opacity-0 transition-opacity duration-500 pointer-fine:group-hover:opacity-100" />
        </Link>

        {/* Top chips */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex sm:inset-x-3 sm:top-3 items-start justify-between gap-2">
          {badge ? (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/90 px-2 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur sm:px-2.5 sm:text-[10px] sm:tracking-[0.14em]">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              {badge}
            </span>
          ) : (
            <span />
          )}
          <div className="flex flex-col items-end gap-1">
            {outOfStock && (
              <span className="whitespace-nowrap rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
                Out of stock
              </span>
            )}
            {product.visibility === "RETAILERS_ONLY" && (
              <span className="whitespace-nowrap rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-gold-pale backdrop-blur">
                Trade only
              </span>
            )}
            {product.variantCount > 1 && (
              <span className="hidden whitespace-nowrap rounded-full bg-white/75 px-2.5 py-1 text-[10px] font-medium text-ink/80 backdrop-blur sm:inline-block">
                {product.variantCount} variants
              </span>
            )}
          </div>
        </div>

        {/* Hover action — mouse devices only */}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition-all duration-300 ease-out pointer-fine:block group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <AddToEnquiryButton
            slug={product.slug || product.sku}
            quickVariantId={product.firstVariant?.id}
            variantCount={product.variantCount}
            fallbackWhatsappLink={fallbackWa}
            outOfStock={outOfStock}
            variant="primary"
            className="shadow-lg shadow-ink/25"
          />
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="truncate text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold">
            {product.category?.name || "Jewellery"}
          </span>
          {purity && (
            <span className="shrink-0 rounded-full border border-gold/30 bg-champagne/60 px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-gold">
              {purity}
            </span>
          )}
        </div>

        <Link to={detailHref} className="mt-1.5 block">
          <h3 className="marcellus line-clamp-1 text-[17px] leading-snug text-ink transition-colors group-hover:text-gold">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex min-w-0 items-center gap-2 text-[12px] text-muted-ink">
          <span className="truncate font-semibold tracking-[0.08em] text-ink/80">{product.sku}</span>
          {weight && (
            <>
              <span className="h-3 w-px shrink-0 bg-line" />
              <span className="inline-flex shrink-0 items-center gap-1">
                <Scale className="h-3.5 w-3.5 text-gold" strokeWidth={1.75} />
                {weight}
              </span>
            </>
          )}
        </div>

        {/* Touch devices — no hover, so the action lives under the info */}
        <div className="mt-3 pointer-fine:hidden">
          <AddToEnquiryButton
            slug={product.slug || product.sku}
            quickVariantId={product.firstVariant?.id}
            variantCount={product.variantCount}
            fallbackWhatsappLink={fallbackWa}
            variant="primary"
          />
        </div>
      </div>
    </motion.article>
  );
}
