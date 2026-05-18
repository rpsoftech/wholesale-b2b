import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Building2,
  Shield,
  Sparkles,
  Quote,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import SectionReveal, { Stagger, StaggerItem } from "./effects/SectionReveal";
import AnimatedCounter from "./effects/AnimatedCounter";

const CREDENTIALS = [
  { icon: Building2, value: 27, suffix: "+", label: "Years in trade", caption: "Since 1998" },
  { icon: Award, value: 100, suffix: "%", label: "BIS Hallmarked", caption: "Every gram certified" },
  { icon: Shield, value: 2180, suffix: "+", label: "SKUs Catalogued", caption: "Live & expanding" },
  { icon: Sparkles, value: 150, suffix: "+", label: "Retailers Onboard", caption: "Verified & active" },
];

const TESTIMONIALS = [
  {
    quote:
      "RP Gold's WhatsApp desk has replaced two emails and three calls for every quotation. We close enquiries the same day now.",
    name: "Mehul Shah",
    role: "Proprietor",
    business: "Shah & Sons Jewellers, Surat",
  },
  {
    quote:
      "The exclusive Polki line is the reason we stayed. Quality is consistent and the pricing is genuinely wholesale.",
    name: "Priyanka Rathore",
    role: "Director",
    business: "Rathore Heritage, Jaipur",
  },
  {
    quote:
      "Approved in 18 hours. Their team called personally to walk us through the platform. Old-school service, new-school tools.",
    name: "Anand Iyer",
    role: "Partner",
    business: "Iyer Jewels, Chennai",
  },
];

export default function TrustSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((a) => (a + 1) % TESTIMONIALS.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  const next = () => setActive((a) => (a + 1) % TESTIMONIALS.length);
  const prev = () => setActive((a) => (a - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <section className="relative py-20 lg:py-28 overflow-hidden section-perf">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-10 right-10 h-72 w-72 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute bottom-20 left-10 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-16 lg:mb-20">
          <SectionReveal direction="left">
            <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
              <Shield className="h-3 w-3" />
              Trusted credentials
            </div>
            <h2 className="marcellus text-3xl sm:text-4xl lg:text-5xl text-slate-800 leading-[1.15]">
              Three decades of trust,
              <br />
              <span className="gold-shimmer italic">hallmarked in every gram.</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              RP Gold has supplied India's finest retail jewellers since 1998.
              Every piece in our catalogue is BIS hallmarked, GST invoiced and
              backed by lifetime exchange.
            </p>
          </SectionReveal>

          <Stagger className="grid grid-cols-2 gap-3 sm:gap-4" gap={0.1}>
            {CREDENTIALS.map((cred) => (
              <StaggerItem key={cred.label}>
                <div className="group relative tilt-on-hover rounded-2xl gold-edge glass-soft p-5 transition-all hover:shadow-lg hover:shadow-amber-500/15 overflow-hidden">
                  <motion.div
                    whileHover={{ rotate: 12, scale: 1.1 }}
                    transition={{ duration: 0.4 }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 shadow-sm"
                  >
                    <cred.icon className="h-4 w-4" />
                  </motion.div>
                  <div className="mt-3 marcellus text-2xl text-slate-800">
                    <AnimatedCounter value={cred.value} suffix={cred.suffix} />
                  </div>
                  <div className="text-[12px] font-medium text-slate-700 mt-0.5">
                    {cred.label}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-amber-600/80 mt-0.5">
                    {cred.caption}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <SectionReveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="marcellus text-2xl sm:text-3xl lg:text-4xl text-slate-800 leading-tight">
              What our retailers say
            </h3>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Hear from jewellers who source from RP Gold every season.
            </p>
          </div>
        </SectionReveal>

        <SectionReveal direction="scale">
          <div className="relative rounded-3xl glass-premium p-6 sm:p-10 lg:p-14 overflow-hidden">
            <div className="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-sky-300/30 blur-3xl" />

            <Quote className="relative h-12 w-12 text-amber-400/70" />

            <div className="relative mt-4 min-h-[180px] sm:min-h-[160px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <p className="marcellus text-xl sm:text-2xl lg:text-3xl text-slate-800 leading-snug italic">
                    "{TESTIMONIALS[active].quote}"
                  </p>

                  <div className="mt-6 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-white marcellus text-lg shadow-md">
                        {TESTIMONIALS[active].name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          {TESTIMONIALS[active].name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {TESTIMONIALS[active].role} · {TESTIMONIALS[active].business}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative mt-8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === active
                        ? "w-8 bg-gradient-to-r from-amber-400 to-amber-600"
                        : "w-2 bg-amber-200 hover:bg-amber-300"
                    }`}
                    aria-label={`Show testimonial ${i + 1}`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={prev}
                  className="h-9 w-9 rounded-full glass-soft text-amber-700 hover:bg-white hover:shadow-md flex items-center justify-center transition-all"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={next}
                  className="h-9 w-9 rounded-full glass-soft text-amber-700 hover:bg-white hover:shadow-md flex items-center justify-center transition-all"
                  aria-label="Next"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
