import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PRODUCTS, categoryLabel, formatWeight } from "../catalogue/_data";

const ARRIVALS = [...PRODUCTS]
  .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
  .slice(0, 8);

export default function HomeArrivals() {
  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        {/* Header */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
              Just In
            </div>
            <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-slate-900 sm:text-[34px]">
              New arrivals
            </h2>
            <div className="mt-4 h-px w-12 bg-amber-500" />
          </div>
          <Link
            to="/catalogue"
            className="group hidden shrink-0 items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-slate-600 transition-colors hover:text-amber-700 sm:inline-flex"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Product grid */}
        <div className="mt-9 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {ARRIVALS.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (i % 4) * 0.06 }}
            >
              <Link
                to={`/catalogue/${p.sku}`}
                className="group block overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(15,23,42,0.3)]"
              >
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy" decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  {p.badge && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-amber-700">
                      {p.badge}
                    </span>
                  )}
                </div>
                <div className="p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700">
                    {p.purity} · {categoryLabel(p.category)}
                  </div>
                  <h3 className="mt-1 marcellus text-[15px] leading-snug text-slate-900 line-clamp-1 transition-colors group-hover:text-amber-800">
                    {p.name}
                  </h3>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-slate-500">
                    <span className="truncate">{p.sku}</span>
                    <span className="shrink-0 font-medium text-slate-700">
                      {formatWeight(p.weight)}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Mobile view-all */}
        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-6 py-3 text-[13px] font-semibold text-slate-900 shadow-lg shadow-amber-500/25"
          >
            View full catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
