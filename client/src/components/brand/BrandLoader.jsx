import { useEffect } from "react";
import { motion } from "framer-motion";
import { GoldWordmark } from "./Brand";

/**
 * Full-screen branded splash — shown once on every fresh visit while the app
 * boots. Espresso-ink canvas with antique-gold accents, matching the home
 * hero it hands over to.
 *
 * index.html paints a static copy of this (#boot-splash) before any JS runs,
 * so there is no white flash; this component removes it once it is on screen.
 * Keep the two layouts in step.
 */
export default function BrandLoader() {
  useEffect(() => {
    document.getElementById("boot-splash")?.remove();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-ink"
      role="status"
      aria-label="Loading RP Gold"
    >
      {/* Soft gold light, like the hero and trade bands */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/20 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

      {/* Mark inside a fine gold ring, with a slow rotating dashed orbit */}
      <div className="relative flex h-[168px] w-[168px] items-center justify-center">
        <motion.svg
          className="absolute inset-0"
          viewBox="0 0 168 168"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ duration: 16, ease: "linear", repeat: Infinity }}
          aria-hidden
        >
          <defs>
            <linearGradient id="bootOrbit" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c9a35a" stopOpacity="0.05" />
              <stop offset="50%" stopColor="#c9a35a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#c9a35a" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <circle cx="84" cy="84" r="82" stroke="url(#bootOrbit)" strokeWidth="1.2" strokeDasharray="2 8" strokeLinecap="round" />
        </motion.svg>

        <motion.div
          initial={{ scale: 0.9, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-[128px] w-[128px] items-center justify-center overflow-hidden rounded-full border border-gold-bright/30 bg-white shadow-lg"
        >
          <img
            src="/rp-gold-logo.jpeg"
            alt="RP Gold"
            width={92}
            height={92}
            className="h-[92px] w-[92px] object-contain"
          />
        </motion.div>
      </div>

      {/* Wordmark + ornament + tagline */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-7 flex flex-col items-center"
      >
        <GoldWordmark size="text-[30px] sm:text-[34px]" className="tracking-[0.18em]" />
        <span className="mt-3 inline-flex items-center gap-2" aria-hidden>
          <span className="h-px w-8 bg-gold-bright/50" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-bright" />
          <span className="h-px w-8 bg-gold-bright/50" />
        </span>
        <span className="mt-3 text-[10px] uppercase tracking-[0.38em] text-white/55 sm:text-[11px]">
          Bullion · Jewellery · Wholesale
        </span>
      </motion.div>

      {/* Progress hairline */}
      <div className="relative mt-10 h-px w-40 overflow-hidden bg-white/10">
        <motion.div
          className="h-full bg-gradient-to-r from-gold/0 via-gold-bright to-gold/0"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.3, ease: "easeInOut", repeat: Infinity }}
        />
      </div>
    </motion.div>
  );
}
