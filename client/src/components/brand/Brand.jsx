export function RPGoldMark({ size = 56, className = "", rounded = "rounded-lg" }) {
  return (
    <img
      src="/rp-gold-logo.jpeg"
      alt="RP Gold"
      width={size}
      height={size}
      loading="eager"
      decoding="async"
      style={{ width: size, height: size }}
      className={`inline-block shrink-0 bg-white object-contain ring-1 ring-gold-bright/20 shadow-sm ${rounded} ${className}`}
    />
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
