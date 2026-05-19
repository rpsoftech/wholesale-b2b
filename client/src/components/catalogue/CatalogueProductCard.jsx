import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageCircle, Lock, Eye } from "lucide-react";
import { categoryLabel, formatWeight } from "./_data";

export default function CatalogueProductCard({ product, onPreview }) {
  const message = encodeURIComponent(
    `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group relative tilt-on-hover rounded-2xl gold-edge glass-soft overflow-hidden hover:shadow-2xl hover:shadow-amber-500/20 flex flex-col"
    >
      <Link
        to={`/catalogue/${product.sku}`}
        aria-label={`View ${product.name} details`}
        className={`relative aspect-square bg-gradient-to-br ${product.tone} overflow-hidden block`}
      >
        {/* shine sweep */}
        <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1100ms] ease-out z-20" />

        {product.image && (
          <img
            src={product.image}
            alt={product.alt || product.name}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        )}

        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/30 via-black/10 to-transparent" />

        {product.badge && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center rounded-md bg-white/95 backdrop-blur px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200 z-10">
            {product.badge}
          </span>
        )}

        {product.locked && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 inline-flex items-center gap-1 rounded-md bg-slate-900/90 backdrop-blur px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-200 z-10">
            <Lock className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
            <span className="hidden sm:inline">Exclusive</span>
          </span>
        )}

        {/* Quick-view button (desktop only) */}
        {onPreview && (
          <div className="hidden md:block absolute inset-x-3 bottom-3 z-10 translate-y-12 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
            <button
              type="button"
              onClick={() => onPreview(product)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/95 backdrop-blur px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-white shadow-md"
            >
              <Eye className="h-3 w-3" />
              Quick View
            </button>
          </div>
        )}
      </Link>

      <div className="p-2.5 sm:p-3.5 lg:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em]">
          <span className="text-amber-600 truncate">
            {product.purity} · {product.subcategory}
          </span>
          <span className="hidden sm:inline text-slate-400 shrink-0">
            {categoryLabel(product.category)}
          </span>
        </div>
        <Link
          to={`/catalogue/${product.sku}`}
          className="block mt-1"
        >
          <h3 className="marcellus text-[15px] sm:text-base lg:text-lg text-slate-800 line-clamp-1 group-hover:text-amber-800 transition-colors leading-snug">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500">
          <span className="truncate">SKU · {product.sku}</span>
          <span className="shrink-0 font-medium text-slate-600 hidden sm:inline">
            {formatWeight(product.weight)}
          </span>
        </div>

        <a
          href={`https://wa.me/919999999999?text=${message}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Enquire about ${product.name} on WhatsApp`}
          className="mt-auto group/wa relative flex items-center justify-center gap-1 sm:gap-1.5 w-full rounded-lg bg-emerald-500 hover:bg-emerald-600 px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium text-white shadow-md shadow-emerald-500/25 transition-all overflow-hidden"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/wa:translate-x-full transition-transform duration-700" />
          <MessageCircle className="relative h-3.5 w-3.5 shrink-0" />
          <span className="relative truncate">
            <span className="sm:hidden">Enquire</span>
            <span className="hidden sm:inline">Enquire on WhatsApp</span>
          </span>
        </a>
      </div>
    </motion.div>
  );
}
