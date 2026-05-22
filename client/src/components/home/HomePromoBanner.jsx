import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function HomePromoBanner() {
  const navigate = useNavigate();

  return (
    <section className="relative h-[46vh] min-h-[340px] max-h-[460px] w-full overflow-hidden">
      <img
        src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1680&q=72&auto=format&fit=crop"
        alt="The Bridal Heritage Edit"
        loading="lazy" decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Flat scrim — solid, no gradient */}
      <div className="absolute inset-0 bg-slate-950/60" />

      <div className="relative z-10 flex h-full items-center">
        <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="max-w-xl"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-amber-400" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-amber-300">
                Spring 2026 · Featured Edit
              </span>
            </div>
            <h2 className="mt-4 marcellus text-[30px] leading-[1.1] text-white sm:text-[44px]">
              The Bridal Heritage Edit
            </h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/75">
              Forty new heavy sets — Polki, Temple and Antique — crafted for the
              season's grandest weddings. Now open for trade enquiry.
            </p>
            <button
              type="button"
              onClick={() => navigate("/collections")}
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
            >
              Explore the edit
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
