import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHead from "./SectionHead";
import {
  CATEGORIES,
  countByCategory,
  previewImageFor,
} from "../catalogue/_data";

export default function HomeCategoryGrid() {
  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8">
        <SectionHead
          eyebrow="Browse"
          title="Shop by"
          accent="category"
          desc="Six houses of craft — from everyday chains to heavy bridal sets, every piece BIS hallmarked."
        />

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-11 sm:gap-5 lg:grid-cols-3">
          {CATEGORIES.map((cat, i) => {
            const image = previewImageFor(cat.id);
            const count = countByCategory(cat.id);
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.07 }}
              >
                <Link
                  to={`/catalogue/${cat.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1 hover:ring-amber-300 hover:shadow-[0_22px_44px_-22px_rgba(15,23,42,0.28)]"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    {image && (
                      <img
                        src={image}
                        alt={cat.label}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                    )}
                    {/* Count badge */}
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-700 ring-1 ring-black/5 sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.12em]">
                      {count} {count === 1 ? "design" : "designs"}
                    </span>
                  </div>

                  {/* Info bar */}
                  <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-5 sm:py-4">
                    <div className="min-w-0">
                      <h3 className="marcellus truncate text-[15px] leading-tight text-slate-900 sm:text-xl">
                        {cat.label}
                      </h3>
                      <div className="mt-0.5 truncate text-[11px] font-medium text-amber-700 sm:mt-1 sm:text-[12px]">
                        View collection
                      </div>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200 transition-colors duration-300 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500 sm:h-9 sm:w-9">
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
