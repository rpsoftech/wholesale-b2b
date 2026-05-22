import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, PencilRuler, Boxes, BadgeCheck } from "lucide-react";

const STEPS = [
  {
    icon: PencilRuler,
    n: "01",
    title: "Share your brief",
    desc: "Send a sketch, a reference photo or a sample piece — whatever your customer has in mind.",
  },
  {
    icon: Boxes,
    n: "02",
    title: "Quote & CAD render",
    desc: "We cost it to the gram and send a 3D render for sign-off before any metal is cut.",
  },
  {
    icon: BadgeCheck,
    n: "03",
    title: "Crafted & hallmarked",
    desc: "Hand-made at our Jaipur bench, BIS hallmarked, and dispatched straight to your store.",
  },
];

export default function HomeBespoke() {
  const navigate = useNavigate();

  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="relative order-2 lg:order-1"
        >
          <img
            src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1100&q=78&auto=format&fit=crop"
            alt="Bespoke jewellery being crafted at the RP Gold bench"
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-full rounded-2xl object-cover ring-1 ring-slate-200 sm:aspect-[5/4] lg:aspect-[4/5]"
          />
          {/* Floating stat card */}
          <div className="absolute -bottom-6 right-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-[0_22px_44px_-22px_rgba(15,23,42,0.4)] sm:right-8">
            <div className="marcellus text-[26px] leading-none text-slate-900">
              2,500+
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              custom orders crafted
            </div>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="order-1 lg:order-2"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
            Made to Order
          </div>
          <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-slate-900 sm:text-[34px] lg:text-[38px]">
            Bespoke pieces, crafted to your brief
          </h2>
          <div className="mt-4 h-px w-12 bg-amber-500" />
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-slate-500">
            Can't find it in the catalogue? Commission it. From a single
            signature piece to a full bridal set, our workshop builds to your
            specification — gold weight, stones and finish, exactly as ordered.
          </p>

          {/* Steps */}
          <div className="mt-7 space-y-4">
            {STEPS.map((s) => (
              <div key={s.n} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-amber-600">
                      {s.n}
                    </span>
                    <span className="text-[14px] font-semibold text-slate-900">
                      {s.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-slate-500">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/contact")}
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
          >
            Start a custom order
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
