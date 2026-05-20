import { motion } from "framer-motion";

/**
 * Full-screen branded splash loader — shown once on every fresh visit
 * while the app boots. The RP GOLD mark draws itself in stroke-by-stroke,
 * the wordmark settles in, and a gold progress line fills.
 */

// The RP GOLD mark, broken into draw-order strokes (circle first, then the R).
const STROKES = [
  { d: "M28 25 Q60 8, 96 28 Q108 38, 108 60", w: 4, grad: "loaderGold" },
  { d: "M22 38 Q10 60, 22 86 Q30 100, 50 104", w: 4, grad: "loaderGold" },
  { d: "M36 96 Q60 110, 92 100", w: 3, grad: "loaderGold" },
  { d: "M52 36 L52 88", w: 6, grad: "loaderGold2" },
  { d: "M52 36 Q78 36, 80 52 Q80 64, 64 66 L52 66", w: 6, grad: "loaderGold2" },
  { d: "M62 66 Q72 78, 84 92", w: 6, grad: "loaderGold2" },
];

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
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/35 blur-[100px]" />

      {/* Mark + slowly rotating accent ring */}
      <div className="relative flex h-[200px] w-[200px] items-center justify-center">
        <motion.svg
          className="absolute"
          width="196"
          height="196"
          viewBox="0 0 196 196"
          fill="none"
          animate={{ rotate: 360 }}
          transition={{ duration: 16, ease: "linear", repeat: Infinity }}
        >
          <defs>
            <linearGradient id="loaderRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#d4a017" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fcd34d" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle
            cx="98"
            cy="98"
            r="94"
            fill="none"
            stroke="url(#loaderRing)"
            strokeWidth="1.4"
            strokeDasharray="2 8"
            strokeLinecap="round"
          />
        </motion.svg>

        {/* The RP GOLD mark — draws in stroke by stroke */}
        <motion.svg
          width="132"
          height="132"
          viewBox="0 0 120 120"
          fill="none"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <defs>
            <linearGradient id="loaderGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="25%" stopColor="#facc15" />
              <stop offset="55%" stopColor="#d4a017" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>
            <linearGradient id="loaderGold2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>
          </defs>
          {STROKES.map((s, i) => (
            <motion.path
              key={i}
              d={s.d}
              stroke={`url(#${s.grad})`}
              strokeWidth={s.w}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: {
                  duration: 0.65,
                  delay: 0.15 + i * 0.1,
                  ease: "easeInOut",
                },
                opacity: { duration: 0.2, delay: 0.15 + i * 0.1 },
              }}
            />
          ))}
        </motion.svg>
      </div>

      {/* Wordmark */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative -mt-2 text-center"
      >
        <div className="marcellus text-[32px] sm:text-[36px] leading-none tracking-[0.14em] bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 bg-clip-text text-transparent">
          RP GOLD
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.15 }}
          className="mt-2 text-[10px] sm:text-[11px] uppercase tracking-[0.36em] text-slate-400"
        >
          Bullion · Jewellery · Wholesale
        </motion.div>
      </motion.div>

      {/* Gold progress line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 1.05 }}
        className="relative mt-9 h-[3px] w-32 overflow-hidden rounded-full bg-amber-100"
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-500 to-amber-600"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.05, delay: 1.05, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}
