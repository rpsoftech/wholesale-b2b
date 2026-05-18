import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ShieldCheck,
  Award,
  Gem,
  TrendingUp,
  Sparkles,
  Star,
  Quote,
} from "lucide-react";
import { RPGoldMark, GoldWordmark } from "../../components/brand/Brand";
import SparkleField from "../../components/home/effects/SparkleField";

const TRUST_CHIPS = [
  { icon: ShieldCheck, label: "KYC-verified retailers only" },
  { icon: Award, label: "BIS hallmarked gold · GST invoiced" },
  { icon: Gem, label: "Daily live bullion rates" },
];

export default function AuthLayout({ children, eyebrow, headline, subhead }) {
  return (
    <div className="relative min-h-screen home-bg poppins text-slate-800 overflow-hidden">
      {/* Decorative orbs + sparkles */}
      <div className="pointer-events-none absolute -top-40 -left-40 h-[44rem] w-[44rem] rounded-full bg-sky-300/30 blur-3xl float-orb-slow" />
      <div className="pointer-events-none absolute bottom-0 -right-32 h-[36rem] w-[36rem] rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[24rem] w-[24rem] rounded-full bg-blue-200/30 blur-3xl" />
      <SparkleField count={14} />

      <div className="relative grid lg:grid-cols-12 min-h-screen">
        {/* LEFT — brand showcase (lg+ only) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative flex-col justify-between p-10 xl:p-14">
          <BrandPanel eyebrow={eyebrow} headline={headline} subhead={subhead} />
        </aside>

        {/* RIGHT — form panel */}
        <main className="lg:col-span-7 xl:col-span-6 relative flex flex-col min-h-screen bg-white/40 backdrop-blur-sm lg:bg-white/55 lg:border-l border-white/60">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-2 sm:gap-3 px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 lg:py-5 border-b border-white/50">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 sm:gap-2 text-[12.5px] sm:text-[13px] font-medium text-slate-600 hover:text-amber-700 transition-colors shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sm:hidden">Home</span>
            </Link>

            <Link
              to="/"
              className="flex items-center gap-2 lg:hidden min-w-0"
            >
              <RPGoldMark size={28} />
              <GoldWordmark size="text-sm sm:text-base" className="truncate" />
            </Link>

            <div className="hidden lg:flex items-center gap-2 text-[11px] text-slate-500 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
              Secure · 256-bit encrypted
            </div>
          </div>

          {/* Form content */}
          <div className="flex-1 flex items-start sm:items-center justify-center px-4 sm:px-6 md:px-8 lg:px-10 py-6 sm:py-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-full max-w-md"
            >
              {children}
            </motion.div>
          </div>

          {/* Footer */}
          <footer className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-t border-white/50 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] text-slate-500">
            <span className="truncate">© 2026 RP Gold Jewellers</span>
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <a className="hover:text-amber-700 cursor-pointer">Privacy</a>
              <a className="hover:text-amber-700 cursor-pointer">Terms</a>
              <a className="hover:text-amber-700 cursor-pointer hidden sm:inline">
                Support
              </a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

function BrandPanel({ eyebrow, headline, subhead }) {
  return (
    <>
      {/* Top: logo lockup */}
      <Link to="/" className="relative flex items-center gap-3">
        <motion.div
          whileHover={{ rotate: -8, scale: 1.05 }}
          transition={{ duration: 0.4 }}
        >
          <RPGoldMark size={48} />
        </motion.div>
        <div className="leading-tight">
          <GoldWordmark size="text-xl" />
          <div className="text-[10px] uppercase tracking-[0.28em] text-slate-500 mt-0.5">
            Bullion · Jewellery · Wholesale
          </div>
        </div>
      </Link>

      {/* Middle: headline + showcase */}
      <div className="relative my-auto py-10 max-w-md">
        {eyebrow && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-5"
          >
            <Sparkles className="h-3 w-3" />
            {eyebrow}
          </motion.div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="marcellus text-4xl xl:text-5xl text-slate-800 leading-[1.05] tracking-tight"
        >
          {headline ? (
            headline
          ) : (
            <>
              Where craftsmanship
              <br />
              <span className="gold-shimmer italic">meets commerce.</span>
            </>
          )}
        </motion.h1>

        {subhead && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-5 text-[15px] text-slate-600 leading-relaxed"
          >
            {subhead}
          </motion.p>
        )}

        {/* Live rate widget */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="mt-7 rounded-2xl glass-premium gold-edge p-4 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full bg-amber-300/40 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 text-white shadow-md shadow-amber-500/30">
              <span className="absolute inset-0 rounded-2xl bg-amber-500/30 blur pulse-ring" />
              <span className="relative marcellus text-sm font-bold">Au</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                  Live · 22K Gold
                </span>
              </div>
              <div className="mt-0.5 flex items-end gap-1.5">
                <span className="marcellus text-2xl text-slate-800 leading-none">
                  ₹7,185
                </span>
                <span className="text-xs text-slate-500 pb-1">/g</span>
              </div>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1 rounded-md bg-emerald-100 text-emerald-700 px-1.5 py-0.5 text-[10px] font-semibold">
                <TrendingUp className="h-2.5 w-2.5" />
                +0.42%
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Updated 12s ago
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trust chips */}
        <motion.ul
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } },
          }}
          className="mt-6 space-y-2"
        >
          {TRUST_CHIPS.map((chip) => (
            <motion.li
              key={chip.label}
              variants={{
                hidden: { opacity: 0, x: -12 },
                show: { opacity: 1, x: 0 },
              }}
              className="flex items-center gap-3 text-sm text-slate-700"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/70 ring-1 ring-amber-200 text-amber-700 shrink-0">
                <chip.icon className="h-3.5 w-3.5" />
              </span>
              {chip.label}
            </motion.li>
          ))}
        </motion.ul>

        {/* Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="mt-7 rounded-2xl bg-white/60 ring-1 ring-white/80 p-4 relative"
        >
          <Quote className="h-5 w-5 text-amber-400/70 mb-1.5" />
          <p className="text-[13px] text-slate-700 italic leading-relaxed">
            "Approved in 18 hours. Old-school service, new-school tools."
          </p>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-white marcellus text-xs shadow-sm">
                AI
              </div>
              <div className="leading-tight">
                <div className="text-[12px] font-semibold text-slate-800">
                  Anand Iyer
                </div>
                <div className="text-[10px] text-slate-500">
                  Iyer Jewels, Chennai
                </div>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-3 w-3 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom */}
      <div className="relative flex items-center justify-between text-[11px] text-slate-500">
        <span>27+ years · 150+ retailers · 30+ cities</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
          BIS Hallmark · HM/AHM/0124
        </span>
      </div>
    </>
  );
}
