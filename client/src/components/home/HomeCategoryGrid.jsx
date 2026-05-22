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
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Browse"
          title="Shop by"
          accent="category"
          desc="Six houses of craft — from everyday chains to heavy bridal sets, every piece BIS hallmarked."
        />

        <div className="mt-11 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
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
                  to={`/catalogue?category=${cat.id}`}
                  className="group block overflow-hidden rounded-2xl ring-1 ring-slate-200 transition-shadow hover:shadow-[0_18px_40px_-20px_rgba(15,23,42,0.25)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    {image && (
                      <img
                        src={image}
                        alt={cat.label}
                        loading="lazy" decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-slate-950/45" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                      <div>
                        <h3 className="marcellus text-lg text-white sm:text-xl">
                          {cat.label}
                        </h3>
                        <div className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/70">
                          {count} designs
                        </div>
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 transition-colors group-hover:bg-amber-500 group-hover:ring-amber-500">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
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
