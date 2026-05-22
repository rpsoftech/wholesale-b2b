import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Crown, ArrowRight, Lock } from "lucide-react";

export default function ExclusiveTeaserCard() {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      {/* Locked tile */}
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-amber-100 ring-1 ring-amber-200">
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1.5 p-3">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className="rounded-md bg-amber-200/70 ring-1 ring-amber-300/60"
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-amber-50/70 backdrop-blur-[3px]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white shadow-lg shadow-amber-500/30">
            <Lock className="h-5 w-5" />
          </span>
          <span className="mt-2 rounded-full border border-amber-300 bg-white px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-amber-800">
            Exclusive
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="px-0.5 pt-2.5">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700">
          <Crown className="h-3 w-3" />
          For approved retailers
        </div>
        <h3 className="marcellus mt-0.5 text-[15px] leading-snug text-slate-900">
          More collections inside
        </h3>
        <Link
          to="/register"
          className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-amber-600"
        >
          Register to unlock
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}
