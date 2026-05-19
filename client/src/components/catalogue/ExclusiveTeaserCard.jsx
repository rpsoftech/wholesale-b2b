import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Crown, ArrowRight, Lock, Sparkles } from "lucide-react";

export default function ExclusiveTeaserCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl gold-edge bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-50 overflow-hidden shadow-xl shadow-amber-500/15 flex flex-col"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-amber-300/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-yellow-300/40 blur-3xl" />

      {/* Locked grid mockup background */}
      <div className="relative aspect-square bg-gradient-to-br from-amber-200 via-amber-100 to-yellow-100 overflow-hidden">
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 p-3 opacity-50">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className="rounded bg-gradient-to-br from-amber-300 via-yellow-200 to-amber-200 ring-1 ring-amber-400/40"
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-amber-100/40 via-amber-200/30 to-yellow-200/40 backdrop-blur-md" />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex flex-col items-center text-center">
            <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/40">
              <span className="absolute inset-0 rounded-2xl bg-amber-400/40 blur pulse-ring" />
              <Lock className="relative h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 ring-1 ring-amber-300 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-800">
              <Sparkles className="h-2.5 w-2.5" />
              Exclusive
            </div>
          </div>
        </div>
      </div>

      <div className="relative p-3 sm:p-4 lg:p-5 flex-1 flex flex-col">
        <div className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700">
          <Crown className="h-3 w-3" />
          For approved retailers
        </div>
        <h3 className="mt-1 marcellus text-base sm:text-lg lg:text-xl text-slate-800 leading-snug">
          More exclusive collections inside
        </h3>
        <p className="hidden sm:block mt-1 text-[11px] sm:text-[12px] text-slate-600 leading-relaxed">
          Polki, Antique &amp; Bridal lines reserved for verified retailers.
        </p>

        <Link
          to="/register"
          className="mt-auto pt-3 inline-flex items-center justify-center gap-1.5 rounded-lg btn-gold px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium text-white"
        >
          Register to unlock
          <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}
