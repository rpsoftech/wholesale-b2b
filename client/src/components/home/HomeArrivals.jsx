import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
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
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Just In
            </div>
            <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-slate-900 sm:text-[34px]">
              New arrivals
            </h2>
            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-slate-500">
              Freshly crafted pieces added to the wholesale catalogue this week.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="group hidden shrink-0 items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-slate-700 transition-all hover:border-amber-500 hover:bg-amber-50 hover:text-amber-800 sm:inline-flex"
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
                className="group block overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1 hover:ring-amber-300 hover:shadow-[0_22px_48px_-22px_rgba(120,80,10,0.4)]"
              >
                {/* Square image — width === height enforced via aspect-square */}
                <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                  {p.image && (
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                  )}

                  {/* Hover wash */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  {/* Badge */}
                  {p.badge && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-amber-700 shadow-sm backdrop-blur">
                      {p.badge}
                    </span>
                  )}

                  {/* Hover CTA chip */}
                  <span className="absolute bottom-2.5 right-2.5 flex translate-y-2 items-center gap-1 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-900 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>

                <div className="p-3.5">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700">
                    {p.purity} · {categoryLabel(p.category)}
                  </div>
                  <h3 className="mt-1 marcellus text-[15px] leading-snug text-slate-900 line-clamp-1 transition-colors group-hover:text-amber-800">
                    {p.name}
                  </h3>
                  <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11.5px]">
                    <span className="truncate text-slate-500">{p.sku}</span>
                    <span className="shrink-0 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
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
