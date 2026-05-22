import { motion } from "framer-motion";
import { Star, Quote, BadgeCheck } from "lucide-react";

const REVIEWS = [
  {
    quote:
      "The KYC was done in a day and the catalogue pricing is completely transparent. Reordering bridal sets has never been this quick.",
    name: "Mehul Shah",
    business: "Shah & Sons Jewellers",
    city: "Ahmedabad",
    initials: "MS",
    color: "bg-amber-200 text-amber-800",
  },
  {
    quote:
      "Same-day dispatch genuinely holds up. My counter stays stocked through the wedding season without me chasing anyone.",
    name: "Priya Rathod",
    business: "Rathod Jewel House",
    city: "Surat",
    initials: "PR",
    color: "bg-rose-200 text-rose-800",
  },
  {
    quote:
      "Every piece arrives hallmarked with the HUID tag. My customers trust it, and that trust comes straight back to RP Gold.",
    name: "Anil Verma",
    business: "Verma Saraf",
    city: "Jaipur",
    initials: "AV",
    color: "bg-blue-200 text-blue-800",
  },
  {
    quote:
      "Margins are clear before I commit. No haggling, no surprises — just a clean trade rate locked to the quote.",
    name: "Kanaiyalal N.",
    business: "Nanadanvar Jewellers",
    city: "Rajkot",
    initials: "KN",
    color: "bg-emerald-200 text-emerald-800",
  },
  {
    quote:
      "The antique range is unmatched. My festive sales doubled the year I started sourcing from this catalogue.",
    name: "Maurvi Devda",
    business: "Devda Gold Palace",
    city: "Vadodara",
    initials: "MD",
    color: "bg-purple-200 text-purple-800",
  },
  {
    quote:
      "A dedicated WhatsApp desk that actually replies. Enquiry to quotation in under an hour, every single time.",
    name: "Anil Thakor",
    business: "Thakor Jewels",
    city: "Bhavnagar",
    initials: "AT",
    color: "bg-orange-200 text-orange-800",
  },
];

function ReviewCard({ r }) {
  return (
    <div className="rounded-2xl bg-[#faf8f2] p-5 ring-1 ring-slate-200">
      <Quote className="h-6 w-6 text-amber-300" />
      <div className="mt-2 flex items-center gap-0.5">
        {[...Array(5)].map((_, s) => (
          <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        ))}
      </div>
      <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
        "{r.quote}"
      </p>
      <div className="mt-4 flex items-center gap-3 border-t border-slate-200 pt-3.5">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold ${r.color}`}
        >
          {r.initials}
        </span>
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-slate-900">
            {r.name}
          </div>
          <div className="truncate text-[11px] text-slate-500">
            {r.business} · {r.city}
          </div>
        </div>
      </div>
    </div>
  );
}

function MarqueeColumn({ items, direction = "up", duration = 32 }) {
  // Items rendered twice for a seamless loop.
  const loop = [...items, ...items];
  return (
    <div className="group h-full overflow-hidden">
      <div
        className="flex flex-col gap-4"
        style={{
          animation: `tmarq-${direction} ${duration}s linear infinite`,
        }}
      >
        {loop.map((r, i) => (
          <div
            key={i}
            className="[.group:hover_&]:[animation-play-state:paused]"
          >
            <ReviewCard r={r} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomeTestimonials() {
  const colA = REVIEWS.slice(0, 3);
  const colB = REVIEWS.slice(3, 6);

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <style>{`
        @keyframes tmarq-up { from { transform: translateY(0); } to { transform: translateY(-50%); } }
        @keyframes tmarq-down { from { transform: translateY(-50%); } to { transform: translateY(0); } }
      `}</style>

      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left — intro + rating */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 lg:self-center"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
            Trade Partners
          </div>
          <h2 className="mt-2.5 marcellus text-[26px] leading-tight text-slate-900 sm:text-[34px] lg:text-[38px]">
            Hear from our retailers
          </h2>
          <div className="mt-4 h-px w-12 bg-amber-500" />
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-slate-500">
            Every jewel has a story. Here's what jewellers across India say
            about sourcing from RP Gold.
          </p>

          {/* Rating panel */}
          <div className="mt-7 flex items-center gap-4 rounded-2xl bg-[#faf8f2] p-4 ring-1 ring-slate-200 sm:inline-flex sm:gap-5 sm:p-5">
            <div className="shrink-0 text-center">
              <div className="marcellus text-4xl leading-none text-slate-900">
                4.9
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-0.5">
                {[...Array(5)].map((_, s) => (
                  <Star
                    key={s}
                    className="h-3 w-3 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
            </div>
            <div className="h-12 w-px shrink-0 bg-slate-200" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
                <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="truncate">150+ verified retailers</span>
              </div>
              <div className="mt-0.5 text-[12px] text-slate-500">
                Reviewing across 30 cities
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right — scrolling review wall */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 h-[440px] sm:h-[480px] [mask-image:linear-gradient(to_bottom,transparent,#000_11%,#000_89%,transparent)]">
            <MarqueeColumn items={colA} direction="up" duration={34} />
            <div className="hidden sm:block">
              <MarqueeColumn items={colB} direction="down" duration={38} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
