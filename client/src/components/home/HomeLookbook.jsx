import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const SHOTS = [
  {
    src: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=1100&q=76&auto=format&fit=crop",
    label: "The finishing bench",
    span: "col-span-2 row-span-2",
  },
  {
    src: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&q=76&auto=format&fit=crop",
    label: "Polki detailing",
    span: "",
  },
  {
    src: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=700&q=76&auto=format&fit=crop",
    label: "The antique edit",
    span: "",
  },
  {
    src: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1100&q=76&auto=format&fit=crop",
    label: "Temple haar · 22K, hand-set",
    span: "col-span-2 sm:col-span-3",
  },
];

export default function HomeLookbook() {
  const navigate = useNavigate();

  return (
    <section className="bg-slate-900 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left — editorial copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 lg:self-center"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-400">
              From the Atelier
            </div>
            <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-white sm:text-[34px] lg:text-[40px]">
              Inside the RP Gold workshop
            </h2>
            <div className="mt-4 h-px w-12 bg-amber-500" />
            <p className="mt-5 max-w-md text-[14px] leading-relaxed text-slate-400">
              Every set begins as raw bullion and leaves as heirloom jewellery —
              melted, cast, set and polished by hand at our Jaipur bench. This
              is the craft your counter is built on.
            </p>

            {/* Craft stats */}
            <div className="mt-7 flex divide-x divide-white/10 border-y border-white/10">
              {[
                { v: "27", l: "Years at the bench" },
                { v: "40+", l: "Master karigars" },
                { v: "100%", l: "Hand-finished" },
              ].map((s) => (
                <div key={s.l} className="flex-1 py-4 pr-4 pl-4 first:pl-0">
                  <div className="marcellus text-2xl text-amber-300 sm:text-3xl">
                    {s.v}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-slate-400">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate("/collections")}
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
            >
              Explore the lookbook
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </motion.div>

          {/* Right — clean image gallery */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 auto-rows-[130px] sm:grid-cols-3 sm:auto-rows-[150px]">
              {SHOTS.map((shot, i) => (
                <motion.div
                  key={shot.src}
                  initial={{ opacity: 0, scale: 0.97 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: (i % 4) * 0.08 }}
                  className={`group relative overflow-hidden rounded-xl ring-1 ring-white/10 ${shot.span}`}
                >
                  <img
                    src={shot.src}
                    alt={shot.label}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-slate-950/55" />
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <div className="h-px w-7 bg-amber-400" />
                    <div className="mt-2 text-[12px] font-medium uppercase tracking-[0.12em] text-white">
                      {shot.label}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
