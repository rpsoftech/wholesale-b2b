import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MessageCircle,
  Lock,
  ArrowRight,
  Sparkles,
  Eye,
  ShieldCheck,
} from "lucide-react";
import { categoryLabel, formatWeight } from "./_data";

export default function CompactListCard({ product }) {
  const message = encodeURIComponent(
    `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative rounded-2xl gold-edge glass-soft overflow-hidden hover:shadow-2xl hover:shadow-amber-500/15 hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* shine sweep on hover */}
      <span className="pointer-events-none absolute -inset-y-2 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1100ms] ease-out z-10" />

      <div className="relative flex items-stretch gap-3 sm:gap-5 p-2.5 sm:p-3.5">
        {/* ─── Image ─── */}
        <Link
          to={`/catalogue/${product.sku}`}
          aria-label={`View ${product.name} details`}
          className={`relative shrink-0 w-28 sm:w-40 lg:w-48 aspect-square rounded-xl bg-gradient-to-br ${product.tone} overflow-hidden ring-1 ring-white/60 block`}
        >
          {product.image && (
            <img
              src={product.image}
              alt={product.alt || product.name}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent" />

          {product.badge && (
            <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 inline-flex items-center rounded-md bg-white/95 backdrop-blur px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200 z-10">
              {product.badge}
            </span>
          )}
          {product.locked && (
            <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center gap-0.5 rounded-md bg-slate-900/90 backdrop-blur px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
              <Lock className="h-2.5 w-2.5" />
              <span className="hidden sm:inline">Exclusive</span>
            </span>
          )}

          {/* purity micro-badge */}
          <span className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 inline-flex items-center gap-1 rounded-md bg-white/95 backdrop-blur px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-amber-800 ring-1 ring-amber-200/80">
            <Sparkles className="h-2.5 w-2.5 text-amber-500" />
            {product.purity}
          </span>
        </Link>

        {/* ─── Content + Actions wrapper ─── */}
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-stretch gap-2 sm:gap-4 py-0.5">
          {/* Info block */}
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div className="min-w-0">
              {/* Top meta line */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em]">
                <span className="text-amber-600">{product.subcategory}</span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">
                  {categoryLabel(product.category)}
                </span>
              </div>

              <Link to={`/catalogue/${product.sku}`} className="block">
                <h3 className="mt-1 marcellus text-[17px] sm:text-xl lg:text-2xl text-slate-800 line-clamp-1 group-hover:text-amber-800 transition-colors leading-tight">
                  {product.name}
                </h3>
              </Link>

              {/* SKU line */}
              <div className="mt-1 sm:mt-1.5 flex items-center gap-2 text-[11px] sm:text-[12px] text-slate-500">
                <span className="font-mono text-slate-600">{product.sku}</span>
                <span className="hidden sm:inline text-slate-300">·</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />
                  <span className="font-medium">BIS Hallmark</span>
                </span>
              </div>

              {/* Stat chips */}
              <div className="mt-2 sm:mt-3 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-white/80 ring-1 ring-slate-200 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[10.5px] font-semibold text-slate-700">
                  <span className="text-amber-600">●</span>
                  {formatWeight(product.weight)}
                </span>
                <span className="hidden sm:inline-flex items-center rounded-md bg-amber-50 ring-1 ring-amber-200 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">
                  Made-to-order
                </span>
                <span className="hidden lg:inline-flex items-center rounded-md bg-sky-50 ring-1 ring-sky-200 px-2 py-0.5 text-[10.5px] font-semibold text-sky-700">
                  Trade pricing
                </span>
              </div>
            </div>
          </div>

          {/* ─── Actions ─── */}
          <div className="flex sm:flex-col items-stretch sm:items-end justify-end sm:justify-center gap-2 sm:gap-2.5 sm:w-44 lg:w-48 sm:border-l sm:border-slate-200/70 sm:pl-4">
            {/* Price tag hint (desktop only) */}
            <div className="hidden sm:block text-right">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Trade rate
              </div>
              <div className="marcellus text-[15px] lg:text-base text-slate-800 mt-0.5">
                On enquiry
              </div>
            </div>

            <a
              href={`https://wa.me/919999999999?text=${message}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Enquire about ${product.name} on WhatsApp`}
              className="group/wa relative inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 px-3 sm:px-3.5 py-2 sm:py-2.5 text-[11.5px] sm:text-[12.5px] font-semibold text-white shadow-md shadow-emerald-500/25 transition-all overflow-hidden flex-1 sm:flex-none sm:w-full"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/wa:translate-x-full transition-transform duration-700" />
              <MessageCircle className="relative h-3.5 w-3.5" />
              <span className="relative whitespace-nowrap">Enquire</span>
            </a>

            <Link
              to={`/catalogue/${product.sku}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/80 ring-1 ring-slate-200 hover:bg-white hover:ring-amber-300 px-3 sm:px-3.5 py-2 sm:py-2.5 text-[11.5px] sm:text-[12.5px] font-medium text-slate-700 transition-colors flex-1 sm:flex-none sm:w-full"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">View</span>
              <ArrowRight className="h-3 w-3 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
