import { motion } from "framer-motion";

/**
 * Full-screen branded splash loader — shown once on every fresh visit
 * while the app boots. The RP GOLD logo sits inside a soft white card
 * (so its own background blends in cleanly), wrapped by a slowly
 * rotating gold accent ring, with a gold progress line that fills.
 *
 * Place the logo file at: client/public/rp-gold-logo.jpeg
 */
export default function BrandLoader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#faf8f2]"
      role="status"
      aria-label="Loading RP Gold"
    >
      {/* Warm gold radial glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/35 blur-[110px]"
      />

      {/* Logo card + slowly rotating accent ring */}
      <div className="relative flex h-[210px] w-[210px] items-center justify-center">
        {/* Rotating dashed gold ring */}
        <motion.svg
          className="absolute"
          width="206"
          height="206"
          viewBox="0 0 206 206"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, ease: "linear", repeat: Infinity }}
        >
          <defs>
            <linearGradient id="loaderRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.12" />
              <stop offset="50%" stopColor="#c79a3a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fcd34d" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <circle
            cx="103"
            cy="103"
            r="100"
            fill="none"
            stroke="url(#loaderRing)"
            strokeWidth="1.4"
            strokeDasharray="2 9"
            strokeLinecap="round"
          />
        </motion.svg>

        {/* White card holding the logo */}
        <motion.div
          initial={{ scale: 0.86, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex h-[140px] w-[140px] items-center justify-center rounded-[1.5rem] bg-white p-3.5 shadow-[0_24px_60px_-20px_rgba(140,100,20,0.35)] ring-1 ring-amber-200/70"
        >
          <img
            src="/rp-gold-logo.jpeg"
            alt="RP Gold"
            width="170"
            height="170"
            className="h-full w-full select-none object-contain"
            draggable={false}
          />
        </motion.div>
      </div>

      {/* Tagline */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-1 text-[10px] sm:text-[11px] uppercase tracking-[0.36em] text-[#b08d3e]"
      >
        Bullion · Jewellery · Wholesale
      </motion.div>

      {/* Gold progress line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.9 }}
        className="relative mt-8 h-[3px] w-32 overflow-hidden rounded-full bg-amber-100"
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-500 to-amber-600"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.1, delay: 0.9, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}
