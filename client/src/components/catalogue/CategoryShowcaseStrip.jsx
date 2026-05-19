import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import { CATEGORIES, countByCategory, previewImageFor } from "./_data";

export default function CategoryShowcaseStrip({ active, onSelect }) {
  const items = [
    { id: "all", label: "All Featured", icon: true },
    ...CATEGORIES,
  ];

  return (
    <div className="relative">
      <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-3 -mx-4 sm:-mx-6 lg:-mx-8 2xl:-mx-12 px-4 sm:px-6 lg:px-8 2xl:px-12 snap-x snap-mandatory">
        {items.map((cat, i) => {
          const isActive = active === cat.id;
          const img = previewImageFor(cat.id);
          const count = countByCategory(cat.id);
          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative shrink-0 w-32 sm:w-36 lg:w-40 snap-start rounded-2xl overflow-hidden ring-1 transition-all ${
                isActive
                  ? "ring-amber-400 shadow-xl shadow-amber-500/25 -translate-y-0.5"
                  : "ring-white/70 hover:ring-amber-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/15"
              }`}
              aria-current={isActive ? "true" : undefined}
            >
              <div className="relative aspect-[5/6] bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-50 overflow-hidden">
                {cat.icon ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Layers className="h-10 w-10 text-amber-600/50" />
                  </div>
                ) : (
                  img && (
                    <img
                      src={img}
                      alt={cat.label}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  )
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/15 to-transparent" />

                {isActive && (
                  <div className="absolute top-2 right-2 inline-flex items-center rounded-md bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                    ACTIVE
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 p-3">
                  <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-amber-200">
                    {count} {count === 1 ? "design" : "designs"}
                  </div>
                  <div className="marcellus text-[15px] sm:text-base text-white leading-tight mt-0.5 line-clamp-1">
                    {cat.label}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
