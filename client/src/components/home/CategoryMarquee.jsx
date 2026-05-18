import Marquee from "./effects/Marquee";

const ITEMS = [
  "Antique Polki",
  "Bridal Sets",
  "Temple Jewellery",
  "Diamond Solitaires",
  "Filigree Bangles",
  "Box Chains",
  "Kundan Haar",
  "Engagement Bands",
  "22K Casting",
  "Hallmarked Coins",
  "Silver 999",
  "Custom Orders",
];

export default function CategoryMarquee() {
  return (
    <section className="relative py-8 lg:py-12 overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#cfe2f4] via-[#dde9f6]/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#c7ddf2] via-[#dde9f6]/80 to-transparent z-10 pointer-events-none" />

      <Marquee
        items={ITEMS}
        renderItem={(item) => (
          <div className="flex items-center gap-6 px-6 group">
            <span className="marcellus text-2xl sm:text-3xl bg-gradient-to-br from-amber-600 via-yellow-600 to-amber-800 bg-clip-text text-transparent group-hover:from-amber-500 group-hover:to-amber-700 transition-all whitespace-nowrap">
              {item}
            </span>
            <Diamond />
          </div>
        )}
      />
    </section>
  );
}

function Diamond() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0">
      <path
        d="M7 1L13 7L7 13L1 7L7 1Z"
        fill="url(#dGold)"
        stroke="#a16207"
        strokeWidth="0.5"
      />
      <defs>
        <linearGradient id="dGold" x1="0" y1="0" x2="14" y2="14">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d4a017" />
        </linearGradient>
      </defs>
    </svg>
  );
}
