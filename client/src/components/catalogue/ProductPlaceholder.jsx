import { RPGoldMark } from "../brand/Brand";

/**
 * Branded stand-in for a product photo. ERP pieces arrive without images
 * (admins add them later by SKU), so this is the default look of most tiles —
 * it has to read as intentional: champagne ground, fine lattice, the RP mark,
 * the category and the SKU (many ERP designs share a name; the SKU is the id).
 *
 * Fills its positioned parent (absolute inset-0).
 *
 * size: "thumb" (≤ 80px, mark only) · "card" (grid tiles) · "hero" (PDP gallery)
 */
export default function ProductPlaceholder({ category, sku, size = "card", className = "" }) {
  const isThumb = size === "thumb";
  const isHero = size === "hero";
  const mark = isThumb ? 26 : isHero ? 96 : 52;

  return (
    <span
      className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ivory via-champagne to-gold-pale/70 ${className}`}
    >
      {/* Fine diamond lattice */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-40 [background-image:linear-gradient(45deg,rgba(154,116,49,0.16)_1px,transparent_1px),linear-gradient(-45deg,rgba(154,116,49,0.16)_1px,transparent_1px)] [background-size:22px_22px]"
      />
      {/* Soft light from the top */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.75),transparent_60%)]"
      />
      {!isThumb && (
        <span
          aria-hidden
          className={`absolute rounded-lg border border-gold/25 ${isHero ? "inset-5 sm:inset-7" : "inset-3"}`}
        />
      )}

      <span
        className={`relative flex items-center justify-center rounded-full border border-gold/30 bg-white/70 shadow-sm ${
          isThumb ? "h-10 w-10" : isHero ? "h-36 w-36 sm:h-44 sm:w-44" : "h-20 w-20"
        }`}
      >
        <RPGoldMark size={mark} />
      </span>

      {!isThumb && (category || sku) && (
        <span className={`relative max-w-[85%] text-center ${isHero ? "mt-6" : "mt-3"}`}>
          {category && (
            <span
              className={`block truncate marcellus text-ink/80 ${
                isHero ? "text-[22px] sm:text-[26px]" : "text-[15px]"
              }`}
            >
              {category}
            </span>
          )}
          {sku && (
            <span
              className={`mt-1 block truncate font-medium uppercase text-gold ${
                isHero ? "text-[12px] tracking-[0.32em]" : "text-[10px] tracking-[0.26em]"
              }`}
            >
              {sku}
            </span>
          )}
          {isHero && (
            <span className="mt-3 block text-[11px] uppercase tracking-[0.24em] text-muted-ink">
              Photograph on request
            </span>
          )}
        </span>
      )}
    </span>
  );
}
