import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageCircle, Lock, Eye, Scale } from "lucide-react";
import { categoryLabel, formatWeight } from "./_data";

export default function CatalogueProductCard({ product }) {
  const message = encodeURIComponent(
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
          to={`/catalogue/${product.sku}`}
          aria-label={`View ${product.name} details`}
          className="block h-full w-full"
        >
          {product.image && (
            <img
              src={product.image}
              alt={product.alt || product.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
        </Link>

        {/* Badge */}
        {product.badge && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-amber-700 shadow-sm backdrop-blur">
            {product.badge}
          </span>
        )}

        {/* Exclusive lock */}
        {product.locked && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/90 px-2 py-1 text-[9.5px] font-semibold text-amber-200 backdrop-blur">
            <Lock className="h-2.5 w-2.5" />
            Exclusive
          </span>
        )}

        {/* Hover action buttons */}
        <div className="absolute bottom-2.5 right-2.5 flex translate-y-2 flex-col gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Link
            to={`/catalogue/${product.sku}`}
            aria-label={`View ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-md transition-colors hover:bg-amber-500 hover:text-white"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <a
            href={`https://wa.me/919999999999?text=${message}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Enquire about ${product.name} on WhatsApp`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md transition-colors hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Info */}
      <div className="px-0.5 pt-2.5">
        <Link to={`/catalogue/${product.sku}`} className="block">
          <h3 className="marcellus text-[15px] leading-snug text-slate-900 line-clamp-1 transition-colors group-hover:text-amber-800">
            {product.name}
          </h3>
        </Link>
        <div className="mt-0.5 truncate text-[11.5px] text-slate-400">
          {product.subcategory} · {categoryLabel(product.category)}
        </div>

        {/* Stat strip */}
        <div className="mt-2 flex items-stretch divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 text-[11px] text-slate-600">
          <span className="flex flex-1 items-center justify-center gap-1 py-1.5">
            <Scale className="h-3 w-3 text-slate-400" />
            <span className="font-medium">{formatWeight(product.weight)}</span>
          </span>
          <span className="flex flex-1 items-center justify-center gap-1.5 py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600" />
            <span className="font-semibold text-slate-700">
              {product.purity}
            </span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}
