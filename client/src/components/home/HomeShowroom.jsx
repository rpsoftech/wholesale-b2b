import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Clock, Phone, ArrowRight, Navigation } from "lucide-react";

const DETAILS = [
  {
    icon: MapPin,
    title: "RP Gold House",
    lines: ["Johari Bazaar, Jaipur", "Rajasthan 302003"],
  },
  {
    icon: Clock,
    title: "Trade hours",
    lines: ["Mon – Sat · 11:00 AM – 8:00 PM", "Sunday — by appointment"],
  },
  {
    icon: Phone,
    title: "Trade desk",
    lines: ["+91 99999 99999", "Retailers & wholesale buyers only"],
  },
];

export default function HomeShowroom() {
  const navigate = useNavigate();

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
            Visit Us
          </div>
          <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-slate-900 sm:text-[34px] lg:text-[38px]">
            Meet us at the wholesale showroom
          </h2>
          <div className="mt-4 h-px w-12 bg-amber-500" />
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-slate-500">
            Prefer to see the craftsmanship in hand? Walk into our Jaipur
            showroom — bring your requirements and leave with a sourcing plan.
          </p>

          {/* Detail rows */}
          <div className="mt-7 divide-y divide-slate-200 border-y border-slate-200">
            {DETAILS.map((d) => (
              <div key={d.title} className="flex gap-4 py-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                  <d.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-slate-900">
                    {d.title}
                  </div>
                  {d.lines.map((l) => (
                    <div
                      key={l}
                      className="text-[12.5px] leading-relaxed text-slate-500"
                    >
                      {l}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
            >
              Book an appointment
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <a
              href="https://maps.google.com/?q=Johari+Bazaar+Jaipur"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 transition-colors hover:bg-slate-50"
            >
              <Navigation className="h-4 w-4" />
              Get directions
            </a>
          </div>
        </motion.div>

        {/* Image */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="relative"
        >
          <img
            src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1100&q=78&auto=format&fit=crop"
            alt="RP Gold wholesale showroom"
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full rounded-2xl object-cover ring-1 ring-slate-200 lg:aspect-[5/6]"
          />
          <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-slate-800 ring-1 ring-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Trade-only showroom
          </div>
        </motion.div>
      </div>
    </section>
  );
}
