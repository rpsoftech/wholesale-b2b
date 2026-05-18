export function RPGoldMark({ size = 56 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="RP Gold"
    >
      <defs>
        <linearGradient id="rpGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="25%" stopColor="#facc15" />
          <stop offset="55%" stopColor="#d4a017" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <linearGradient id="rpGold2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
      </defs>
      <path d="M28 25 Q60 8, 96 28 Q108 38, 108 60" stroke="url(#rpGold)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M22 38 Q10 60, 22 86 Q30 100, 50 104" stroke="url(#rpGold)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M52 36 L52 88" stroke="url(#rpGold2)" strokeWidth="6" strokeLinecap="round" />
      <path d="M52 36 Q78 36, 80 52 Q80 64, 64 66 L52 66" stroke="url(#rpGold2)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M62 66 Q72 78, 84 92" stroke="url(#rpGold2)" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M36 96 Q60 110, 92 100" stroke="url(#rpGold)" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function GoldWordmark({ size = "text-3xl", className = "" }) {
  return (
    <span
      className={`marcellus ${size} font-normal tracking-wide bg-gradient-to-br from-amber-200 via-yellow-500 to-amber-700 bg-clip-text text-transparent ${className}`}
    >
      RP GOLD
    </span>
  );
}

export function BrandLockup({ markSize = 44, wordSize = "text-xl", showTagline = true }) {
  return (
    <div className="flex items-center gap-3">
      <RPGoldMark size={markSize} />
      <div className="leading-tight">
        <GoldWordmark size={wordSize} />
        {showTagline && (
          <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500 mt-0.5">
            Bullion · Jewellery · Wholesale
          </div>
        )}
      </div>
    </div>
  );
}
