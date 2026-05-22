import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const FACTS = [
  { value: "1998", label: "Established" },
  { value: "12", label: "Master karigars" },
  { value: "3", label: "Ateliers" },
  { value: "2,180+", label: "Designs" },
];

export default function HomeAbout() {
  const navigate = useNavigate();

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="relative"
        >
          <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
            <img
              src="https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=1100&q=78&auto=format&fit=crop"
              alt="RP Gold atelier craftsmanship"
              loading="lazy" decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {/* Heritage badge */}
          <div className="absolute -bottom-5 -right-3 hidden rounded-xl bg-slate-900 px-5 py-4 text-center sm:block">
            <div className="marcellus text-2xl text-amber-400">27</div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
              Years of craft
            </div>
          </div>
        </motion.div>

        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
            Our House
          </div>
          <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-slate-900 sm:text-[34px]">
            Three generations of goldsmithing
          </h2>
          <div className="mt-4 h-px w-12 bg-amber-500" />
          <p className="mt-5 text-[14px] leading-relaxed text-slate-600">
            RP Gold began as a single workbench in Ahmedabad in 1998. Today our
            karigars craft for retail jewellers across thirty cities — every
            piece BIS hallmarked, HUID tagged and finished by hand.
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-slate-600">
            We don't sell to consumers. We are a trade house — built to keep
            your showroom stocked with designs that move.
          </p>

          {/* Facts */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FACTS.map((f) => (
              <div
                key={f.label}
                className="rounded-xl bg-[#faf8f2] px-2 py-3.5 text-center ring-1 ring-slate-200"
              >
                <div className="marcellus text-lg text-slate-900 sm:text-xl">
                  {f.value}
                </div>
                <div className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {f.label}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/about")}
            className="group mt-7 inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-slate-900 transition-colors hover:text-amber-700"
          >
            More about us
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
