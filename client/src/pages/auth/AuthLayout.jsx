import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ShieldCheck,
  Award,
  Gem,
  Sparkles,
  Star,
  Quote,
} from "lucide-react";
import { RPGoldMark, GoldWordmark } from "../../components/brand/Brand";
import { Ornament } from "../../components/home/SectionHead";

const MOBILE_TRUST = [
  { icon: ShieldCheck, label: "KYC-verified" },
  { icon: Award, label: "BIS hallmarked" },
  { icon: Gem, label: "Live rates" },
];

// Storefront-style auth shell — solid backgrounds, a full-bleed jewellery
// showcase on the left, clean white form panel on the right.
const SHOWCASE_IMG =
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1400&h=1800&q=75&auto=format&fit=crop";

const TRUST_CHIPS = [
  { icon: ShieldCheck, label: "KYC-verified retailers only" },
  { icon: Award, label: "BIS hallmarked gold · GST invoiced" },
  { icon: Gem, label: "Daily live bullion rates" },
];

export default function AuthLayout({ children, eyebrow, headline, subhead }) {
  return (
    <div className="min-h-screen bg-white poppins text-ink">
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* LEFT — jewellery showcase (lg+ only) */}
        <aside className="relative hidden lg:col-span-5 lg:flex xl:col-span-6">
          <img
            src={SHOWCASE_IMG}
            alt="RP Gold jewellery"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Readability overlays */}
          <div className="absolute inset-0 bg-ink/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/35 to-ink/80" />

          <div className="relative flex w-full flex-col justify-between p-10 xl:p-14">
            <BrandPanel
              eyebrow={eyebrow}
              headline={headline}
              subhead={subhead}
            />
          </div>
        </aside>

        {/* RIGHT — form panel */}
        <main className="relative flex min-h-screen flex-col lg:col-span-7 xl:col-span-6">
          {/* Top bar — desktop & tablet */}
          <div className="hidden items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:flex sm:gap-3 sm:px-6 sm:py-4 lg:px-8 lg:py-5">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-muted-ink transition-colors hover:text-gold sm:gap-2 sm:text-[13px]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sm:hidden">Home</span>
            </Link>

            <Link to="/" className="flex min-w-0 items-center gap-2 lg:hidden">
              <RPGoldMark size={28} />
              <GoldWordmark size="text-sm sm:text-base" className="truncate" />
            </Link>

            <div className="hidden shrink-0 items-center gap-2 text-[11px] text-muted-ink lg:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
              Secure · 256-bit encrypted
            </div>
          </div>

          {/* Mobile-only hero banner — gold gradient, brand identity, trust chips */}
          <MobileHero eyebrow={eyebrow} headline={headline} subhead={subhead} />

          {/* Form content */}
          <div className="flex flex-1 items-start justify-center px-4 py-6 sm:items-center sm:px-6 sm:py-10 md:px-8 lg:px-10">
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
          <footer className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-line px-4 py-4 text-[11px] text-muted-ink sm:px-6 sm:py-5 lg:px-8">
            <span className="truncate">© 2026 RP Gold Jewellers</span>
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              <a className="cursor-pointer hover:text-gold">Privacy</a>
              <a className="cursor-pointer hover:text-gold">Terms</a>
              <a className="hidden cursor-pointer hover:text-gold sm:inline">
                Support
              </a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

function MobileHero({ eyebrow, headline, subhead }) {
  return (
    <div className="relative overflow-hidden sm:hidden">
      {/* Gold gradient backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink to-ink-soft" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          background:
            "radial-gradient(circle at 20% 0%, rgba(201, 163, 90, 0.35), transparent 55%), radial-gradient(circle at 90% 100%, rgba(154, 116, 49, 0.25), transparent 50%)",
        }}
      />
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold-bright/15 blur-3xl" />

      <div className="relative px-5 pt-5 pb-6">
        {/* Top row: back link + brand */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] font-medium text-white/90 ring-1 ring-white/15 backdrop-blur transition-colors active:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <RPGoldMark size={30} />
            <GoldWordmark size="text-base" />
          </Link>
        </div>

        {/* Eyebrow */}
        {eyebrow && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-gold-bright/10 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-bright ring-1 ring-gold-bright/30"
          >
            <Sparkles className="h-3 w-3" />
            {eyebrow}
          </motion.div>
        )}

        {/* Headline */}
        {headline && (
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="marcellus mt-2.5 text-[1.7rem] leading-[1.1] tracking-tight text-white"
          >
            {headline}
          </motion.h1>
        )}

        {subhead && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-2 text-[12.5px] leading-relaxed text-white/70"
          >
            {subhead}
          </motion.p>
        )}

        {/* Trust chips row */}
        <motion.ul
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-3 flex items-center justify-between gap-1.5"
        >
          {MOBILE_TRUST.map((chip) => (
            <li
              key={chip.label}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] px-2 py-1.5 text-[10.5px] font-medium text-white/80 ring-1 ring-gold-bright/30"
            >
              <chip.icon className="h-3 w-3 shrink-0 text-gold-bright" />
              <span className="truncate">{chip.label}</span>
            </li>
          ))}
        </motion.ul>
      </div>

      {/* Subtle bottom edge fade into form */}
      <div className="h-2 bg-gradient-to-b from-ink-soft/80 to-transparent" />
    </div>
  );
}

function BrandPanel({ eyebrow, headline, subhead }) {
  return (
    <>
      {/* Top: logo lockup */}
      <Link to="/" className="flex items-center gap-3">
        <motion.div
          whileHover={{ rotate: -8, scale: 1.05 }}
          transition={{ duration: 0.4 }}
        >
          <RPGoldMark size={46} />
        </motion.div>
        <div className="leading-tight">
          <GoldWordmark size="text-xl" />
          <div className="mt-0.5 text-[10px] uppercase tracking-[0.28em] text-white/55">
            Bullion · Jewellery · Wholesale
          </div>
        </div>
      </Link>

      {/* Middle: headline + showcase */}
      <div className="my-auto max-w-md py-10">
        {eyebrow && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full bg-gold-bright/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.28em] text-gold-bright ring-1 ring-gold-bright/30"
          >
            <Sparkles className="h-3 w-3" />
            {eyebrow}
          </motion.div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="marcellus text-4xl leading-[1.05] tracking-tight text-white xl:text-5xl"
        >
          {headline ? (
            headline
          ) : (
            <>
              Where craftsmanship
              <br />
              <span className="italic text-gold-bright">meets commerce.</span>
            </>
          )}
        </motion.h1>

        <Ornament dark className="mt-6" />

        {subhead && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-5 text-[15px] leading-relaxed text-white/70"
          >
            {subhead}
          </motion.p>
        )}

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
              className="flex items-center gap-3 text-sm text-white/85"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold-bright/30 bg-white/5 text-gold-bright">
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
          className="mt-7 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-gold-bright/20"
        >
          <Quote className="mb-1.5 h-5 w-5 text-gold-bright/80" />
          <p className="text-[13px] italic leading-relaxed text-white/85">
            "Approved in 18 hours. Old-school service, new-school tools."
          </p>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-gold-bright to-gold text-ink marcellus text-xs shadow-sm">
                AI
              </div>
              <div className="leading-tight">
                <div className="text-[12px] font-semibold text-white">
                  Anand Iyer
                </div>
                <div className="text-[10px] text-white/55">
                  Iyer Jewels, Chennai
                </div>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-3 w-3 fill-gold-bright text-gold-bright"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom */}
      <div className="flex items-center justify-between text-[11px] text-white/50">
        <span>27+ years · 150+ retailers · 30+ cities</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 blink-dot" />
          BIS Hallmark · HM/AHM/0124
        </span>
      </div>
    </>
  );
}
