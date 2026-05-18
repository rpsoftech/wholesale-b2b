import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Star,
  Package,
  Users,
  Globe,
  Calendar,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
} from "lucide-react";
import SparkleField from "./effects/SparkleField";
import AnimatedCounter from "./effects/AnimatedCounter";

const HERO_SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1800&q=85&auto=format&fit=crop",
    alt: "Bridal polki jewellery on velvet display",
    eyebrow: "Heritage Collection",
    title: "Bridal Polki",
    weight: "78 – 142 g",
  },
  {
    src: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1800&q=85&auto=format&fit=crop",
    alt: "Close-up of gold jewellery chain",
    eyebrow: "Maharaja Series",
    title: "Antique Kada",
    weight: "22 – 48 g",
  },
  {
    src: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1800&q=85&auto=format&fit=crop",
    alt: "Layered gold necklaces",
    eyebrow: "Divine Edition",
    title: "Temple Haar",
    weight: "62 – 110 g",
  },
];

const BENTO_STATS = [
  {
    icon: Package,
    value: 2180,
    suffix: "+",
    label: "Catalogue SKUs",
    caption: "12 categories",
  },
  {
    icon: Users,
    value: 150,
    suffix: "+",
    label: "Verified Retailers",
    caption: "KYC-approved",
  },
  {
    icon: Globe,
    value: 30,
    suffix: "+",
    label: "Cities Served",
    caption: "Pan-India network",
  },
  {
    icon: Calendar,
    value: 27,
    suffix: "+",
    label: "Years in Trade",
    caption: "Trusted since 1998",
  },
];

const LIVE_RATES = [
  { purity: "24K Pure", price: 7820, delta: "+32" },
  { purity: "22K Jewellery", price: 7185, delta: "+29", highlight: true },
  { purity: "18K Casting", price: 5895, delta: "+24" },
  { purity: "Silver 999", price: 98.4, delta: "+0.40", decimals: 2 },
];

export default function HeroSection() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setActive((a) => (a + 1) % HERO_SLIDES.length),
      5500
    );
    return () => clearInterval(id);
  }, []);

  const next = () => setActive((a) => (a + 1) % HERO_SLIDES.length);
  const prev = () =>
    setActive((a) => (a - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  return (
    <section className="relative isolate overflow-hidden">
      {/* ─── Full-bleed background slider ─── */}
      <div className="absolute inset-0 -z-10">
        {HERO_SLIDES.map((slide, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{
              opacity: i === active ? 1 : 0,
              scale: i === active ? 1 : 1.06,
            }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={slide.src}
              alt={slide.alt}
              loading={i === 0 ? "eager" : "lazy"}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </motion.div>
        ))}

        {/* Brand-preserving overlays — strong on the text side, soft on imagery side */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#cfe2f4]/96 via-[#dde9f6]/80 via-50% to-[#cfe2f4]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#c7ddf2]/65 via-transparent to-[#dde9f6]/30" />

        {/* Decorative orbs + sparkles */}
        <div className="absolute -top-40 -left-40 h-[44rem] w-[44rem] rounded-full bg-sky-300/30 blur-3xl float-orb-slow" />
        <div className="absolute top-1/4 -right-32 h-[36rem] w-[36rem] rounded-full bg-amber-200/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-blue-200/30 blur-3xl" />

        <SparkleField count={14} />
      </div>

      {/* ─── Hero content ─── */}
      <div className="relative pt-28 sm:pt-36 lg:pt-40 pb-36 sm:pb-44 lg:pb-56">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT — editorial text + CTAs */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="inline-flex items-center gap-2 rounded-full glass-soft px-3.5 py-1.5 text-[11px] font-medium text-slate-700 mb-6"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-amber-500 pulse-ring" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </span>
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                India's premier B2B platform for wholesale jewellers
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="marcellus text-[2.1rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5rem] leading-[1.02] sm:leading-[0.95] tracking-tight text-slate-800 break-words"
              >
                Where craftsmanship
                <br />
                <span className="gold-shimmer italic">meets commerce.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: "easeOut" }}
                className="mt-6 max-w-xl text-base sm:text-lg text-slate-700 leading-relaxed"
              >
                A private catalogue for retailers — browse public collections
                instantly, unlock exclusive designs after KYC approval, and route
                every enquiry to our sales desk on WhatsApp.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
                className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="group btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-6 py-3 sm:py-3.5 text-sm font-medium text-white"
                >
                  Register as Retailer
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/catalogue")}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white/85 ring-1 ring-slate-200 hover:bg-white hover:ring-amber-300 px-5 sm:px-6 py-3 sm:py-3.5 text-sm font-medium text-slate-700 transition-all"
                >
                  <PlayCircle className="h-4 w-4 text-amber-600" />
                  Browse Catalogue
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.45 }}
                className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {[
                      { initials: "MS", c: "#f59e0b" },
                      { initials: "PR", c: "#fb923c" },
                      { initials: "AI", c: "#d97706" },
                    ].map((a, i) => (
                      <span
                        key={i}
                        className="flex h-8 w-8 items-center justify-center rounded-full ring-2 ring-white/90 text-[10px] font-semibold text-white shadow-sm"
                        style={{ background: a.c }}
                      >
                        {a.initials}
                      </span>
                    ))}
                  </div>
                  <div className="text-[12px] text-slate-700">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="ml-1 font-semibold">4.9</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      150+ verified retailers
                    </div>
                  </div>
                </div>

                <div className="h-8 w-px bg-slate-300/70 hidden sm:block" />

                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <div className="text-[11px] text-slate-700 leading-tight">
                    <div className="font-semibold">BIS Hallmarked</div>
                    <div className="text-slate-500">Every gram certified</div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* RIGHT — featured callout card that swaps with slide */}
            <div className="hidden lg:block lg:col-span-5 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -18, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="ml-auto max-w-sm xl:max-w-md float-y"
                >
                  <div className="rounded-3xl glass-premium gold-edge p-6 xl:p-7 relative overflow-hidden">
                    <div className="absolute -top-16 -right-16 h-44 w-44 rounded-full bg-amber-300/40 blur-3xl pointer-events-none" />

                    <div className="relative flex items-start justify-between gap-3">
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/90 text-amber-800 px-2 py-1 text-[10px] font-semibold ring-1 ring-amber-300/60">
                        <Sparkles className="h-3 w-3" />
                        Now Featured
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {String(active + 1).padStart(2, "0")} ·{" "}
                        {String(HERO_SLIDES.length).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="relative mt-5">
                      <div className="text-[11px] uppercase tracking-[0.22em] text-amber-700 font-semibold mb-1.5">
                        {HERO_SLIDES[active].eyebrow}
                      </div>
                      <div className="marcellus text-3xl xl:text-4xl text-slate-800 leading-[1.05]">
                        {HERO_SLIDES[active].title}
                      </div>
                    </div>

                    <div className="relative mt-6 pt-6 border-t border-slate-200/70 grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                          Purity
                        </div>
                        <div className="marcellus text-lg text-slate-800 mt-0.5">
                          22K · 92.5%
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                          Weight range
                        </div>
                        <div className="marcellus text-lg text-slate-800 mt-0.5">
                          {HERO_SLIDES[active].weight}
                        </div>
                      </div>
                    </div>

                    <div className="relative mt-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-md shadow-amber-500/30">
                          <span className="marcellus text-xs font-bold">Au</span>
                        </div>
                        <div className="leading-tight">
                          <div className="text-[9px] uppercase tracking-[0.18em] text-slate-500 font-semibold">
                            22K · Live
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="marcellus text-base text-slate-800">
                              ₹7,185
                            </span>
                            <span className="text-[10px] text-emerald-700 font-semibold">
                              +0.42%
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate("/catalogue")}
                        className="btn-gold inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-medium text-white whitespace-nowrap"
                      >
                        View collection
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Decorative diamond ornament behind card */}
              <div className="pointer-events-none absolute -top-8 -right-6 h-24 w-24 rounded-full bg-amber-300/30 blur-2xl" />
            </div>
          </div>

          {/* ─── Slider controls (below content) ─── */}
          <div className="mt-8 sm:mt-12 flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show slide ${i + 1}`}
                  className={`group relative h-1 rounded-full transition-all duration-500 overflow-hidden ${
                    i === active ? "w-16 bg-slate-300/40" : "w-2 bg-slate-300"
                  }`}
                >
                  {i === active && (
                    <motion.span
                      key={active}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 5.4, ease: "linear" }}
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-400 to-amber-600"
                    />
                  )}
                </button>
              ))}
              <div className="ml-2 hidden sm:flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={active}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.3 }}
                  >
                    {HERO_SLIDES[active].eyebrow} ·{" "}
                    {HERO_SLIDES[active].title}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="h-10 w-10 rounded-full bg-white/85 ring-1 ring-slate-200 hover:bg-white hover:ring-amber-300 text-slate-700 hover:text-amber-700 flex items-center justify-center transition-all shadow-sm"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="h-10 w-10 rounded-full bg-white/85 ring-1 ring-slate-200 hover:bg-white hover:ring-amber-300 text-slate-700 hover:text-amber-700 flex items-center justify-center transition-all shadow-sm"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Bento stats row — floats up over hero bottom ─── */}
      <div className="relative -mt-20 sm:-mt-28 lg:-mt-32 z-10 pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {BENTO_STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group rounded-2xl glass-premium gold-edge p-5 lg:p-6 relative overflow-hidden hover:shadow-xl hover:shadow-amber-500/15 transition-shadow"
              >
                <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-300/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-start justify-between gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 ring-1 ring-amber-200 text-amber-700">
                    <stat.icon className="h-4 w-4" />
                  </div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-slate-400 font-semibold text-right">
                    {stat.caption}
                  </span>
                </div>
                <div className="relative marcellus text-3xl lg:text-4xl text-slate-800 leading-none">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="relative mt-1 text-[12px] text-slate-600 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Live rate strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-4 rounded-2xl glass-premium gold-edge overflow-hidden"
          >
            <div className="flex flex-wrap items-stretch divide-y sm:divide-y-0 sm:divide-x divide-slate-200/70">
              <div className="flex items-center gap-3 px-5 py-4 w-full sm:w-auto sm:min-w-[220px] bg-gradient-to-br from-amber-50/60 to-transparent">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-md shadow-amber-500/30 shrink-0">
                  <span className="absolute inset-0 rounded-xl bg-amber-500/40 blur pulse-ring" />
                  <span className="relative marcellus text-xs font-bold">Au</span>
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                      Live Bullion · Ahmedabad
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Updated 12 seconds ago
                  </div>
                </div>
              </div>
              {LIVE_RATES.map((r) => (
                <div
                  key={r.purity}
                  className={`flex-1 min-w-[140px] flex items-center justify-between gap-3 px-5 py-4 transition-colors ${
                    r.highlight
                      ? "bg-gradient-to-br from-amber-50 to-yellow-50/60"
                      : "hover:bg-slate-50/40"
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      {r.purity}
                    </div>
                    <div className="marcellus text-lg lg:text-xl text-slate-800 leading-tight">
                      ₹
                      {r.decimals
                        ? r.price.toFixed(2)
                        : r.price.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-100 text-emerald-700 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                    <TrendingUp className="h-2.5 w-2.5" />
                    {r.delta}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
