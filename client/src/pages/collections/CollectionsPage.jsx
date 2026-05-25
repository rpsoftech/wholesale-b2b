import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Gem,
  Award,
  TrendingUp,
  Truck,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import {
  CATEGORIES,
  PRODUCTS,
  countByCategory,
  previewImageFor,
  formatWeight,
} from "../../components/catalogue/_data";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const THEMATIC_EDITS = [
  {
    slug: "polki",
    label: "Polki Heritage",
    blurb: "Uncut diamonds · 22K mount",
    match: (p) => p.subcategory === "Temple" || p.subcategory === "Pendant Set",
  },
  {
    slug: "antique",
    label: "The Antique Vault",
    blurb: "Old-world finish · modern wear",
    match: (p) => p.subcategory === "Antique",
  },
  {
    slug: "diamond",
    label: "Diamond Atelier",
    blurb: "18K casting · brilliant cut",
    match: (p) => p.purity === "18K" || p.badge === "Diamond",
  },
  {
    slug: "bridal",
    label: "Bridal · Spring '26",
    blurb: "Heavy sets · wedding-ready",
    match: (p) => p.weight >= 30,
  },
];

const HERITAGE_STATS = [
  { value: "1978", label: "Established" },
  { value: "47", label: "Years of craft" },
  { value: "12", label: "Master karigars" },
  { value: "1000+", label: "Trade partners" },
];

export default function CollectionsPage() {
  const thematicWithCount = useMemo(
    () =>
      THEMATIC_EDITS.map((t) => {
        const list = PRODUCTS.filter(t.match);
        return { ...t, count: list.length, image: list[0]?.image };
      }),
    []
  );

  // Best sellers: pick first 6 with a badge, fallback to first 6
  const bestSellers = useMemo(() => {
    const badged = PRODUCTS.filter((p) => p.badge).slice(0, 6);
    return badged.length >= 6 ? badged : PRODUCTS.slice(0, 6);
  }, []);

  // Hero montage: 4 photos from different categories
  const heroMontage = useMemo(() => {
    const ids = ["necklaces", "rings", "bangles", "earrings"];
    return ids.map((id) => ({
      id,
      image: previewImageFor(id),
      label: id,
    }));
  }, []);

  return (
    <HomeLayout>
      {/* ───────────────────────── Marquee trust ribbon ───────────────────────── */}
      {/* <TrustMarquee /> */}

      {/* ────────────────────────── Opulent split hero ────────────────────────── */}
      <section className="relative pt-10 sm:pt-12 lg:pt-16 pb-12 sm:pb-16 lg:pb-24">
        <ParchmentBackdrop />

        <div className="relative mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.28em] text-slate-500 mb-8"
          >
            <Link to="/" className="hover:text-amber-700 transition-colors">
              Home
            </Link>
            <span className="text-amber-400">◆</span>
            <span className="text-slate-700">Collections</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Copy column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 order-2 lg:order-1"
            >
              <div className="inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-amber-700">
                <span className="h-px w-7 bg-gradient-to-r from-transparent to-amber-500" />
                Est. 1978 · Mumbai
                <span className="h-px w-7 bg-gradient-to-l from-transparent to-amber-500" />
              </div>

              <ScrollwarkDivider className="my-5" />

              <h1 className="marcellus text-[38px] sm:text-[62px] lg:text-[84px] text-slate-900 leading-[0.98] tracking-tight">
                The
                <span className="block italic gold-shimmer mt-1">
                  Collections.
                </span>
              </h1>

              <ScrollwarkDivider className="mt-6 mb-7" reversed />

              <p className="text-[14px] sm:text-[15.5px] text-slate-600 leading-relaxed max-w-xl">
                Six houses of craft. Three curated editorials. One uninterrupted
                lineage since 1978. Every piece carries a BIS hallmark, HUID
                tag and the day's certified 22K trade rate — purpose-built for
                retailers who weigh provenance before price.
              </p>

              {/* Stats trio */}
              <dl className="mt-8 grid grid-cols-3 gap-4 sm:gap-6 max-w-xl">
                <Stat value={PRODUCTS.length + "+"} label="Designs" />
                <Stat value={CATEGORIES.length} label="Houses" />
                <Stat value="1978" label="Heritage" />
              </dl>

              {/* Seal row */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <SealChip icon={Award} label="BIS Hallmarked" />
                <SealChip icon={ShieldCheck} label="HUID Tagged" />
                <SealChip icon={Gem} label="Trade Pricing" />
              </div>
            </motion.div>

            {/* Image montage column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-6 order-1 lg:order-2"
            >
              <HeroMontage tiles={heroMontage} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── Trust value ribbon ─────────────────────────── */}
      <ValueRibbon />

      {/* ────────────────────────── Featured spotlight ────────────────────────── */}
      <section className="relative pt-16 sm:pt-24 pb-16 sm:pb-24">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <SectionHeading
            volume="Vol. I"
            kicker="Featured Editorial"
            title="The Bridal"
            italic="Heritage"
            suffix="edit."
          />
          <SpotlightCard />
        </div>
      </section>

      {/* ────────────────────────── Category houses ───────────────────────────── */}
      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <SectionHeading
            volume="Vol. II"
            kicker="The Houses"
            title="Browse by"
            italic="craft."
            cta={{ to: "/catalogue", label: "Complete Archive" }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
            {CATEGORIES.map((cat, i) => (
              <CategoryCard key={cat.id} cat={cat} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── Best-sellers carousel ──────────────────────── */}
      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <SectionHeading
            volume="Vol. III"
            kicker="Most Loved"
            title="By our"
            italic="retailers."
            cta={{ to: "/catalogue?sort=trending", label: "All Bestsellers" }}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {bestSellers.map((p, i) => (
              <BestSellerCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────────── Editorials ─────────────────────────────── */}
      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <SectionHeading
            volume="Vol. IV"
            kicker="Curated Editorials"
            title="Hand-picked"
            italic="themes."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {thematicWithCount.map((t, i) => (
              <ThematicCard key={t.slug} edit={t} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────────── Heritage numbers ──────────────────────────── */}
      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <div className="relative rounded-[28px] bg-[#fbf6ec] ring-1 ring-amber-200/70 px-6 sm:px-12 py-10 sm:py-14 overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -left-12 h-56 w-56 rounded-full bg-amber-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-12 h-56 w-56 rounded-full bg-amber-100/50 blur-3xl" />

            <div className="relative text-center mb-9">
              <div className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.32em] text-amber-700 font-semibold">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-amber-500" />
                The Atelier
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-500" />
              </div>
              <h2 className="mt-3 marcellus text-2xl sm:text-3xl lg:text-[40px] text-slate-900 leading-tight">
                A house built by{" "}
                <span className="italic gold-shimmer">hand.</span>
              </h2>
            </div>

            <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-4">
              {HERITAGE_STATS.map((s, i) => (
                <div
                  key={s.label}
                  className="text-center relative px-3"
                >
                  {i > 0 && (
                    <span className="hidden lg:block absolute left-0 top-2 bottom-2 w-px bg-gradient-to-b from-transparent via-amber-300/70 to-transparent" />
                  )}
                  <div className="marcellus italic text-[34px] sm:text-[56px] text-slate-900 leading-none">
                    {s.value}
                  </div>
                  <div className="mt-2 text-[10.5px] uppercase tracking-[0.3em] text-slate-500 font-semibold">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── Velvet dark trade CTA ──────────────────────── */}
      <section className="relative pb-20 sm:pb-28">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
          <VelvetCTA />
        </div>
      </section>
    </HomeLayout>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ORNAMENTS — reusable SVG flourishes
// ═══════════════════════════════════════════════════════════════════════════

function ScrollwarkDivider({ className = "", reversed = false }) {
  return (
    <div
      className={`flex items-center justify-start gap-3 text-amber-500 ${className}`}
    >
      <svg
        viewBox="0 0 120 14"
        fill="none"
        preserveAspectRatio="none"
        className={`h-3.5 w-[60px] shrink sm:w-[120px] ${
          reversed ? "scale-x-[-1]" : ""
        }`}
      >
        <path
          d="M2 7 H40 M44 7 C48 3, 52 3, 56 7 C60 11, 64 11, 68 7"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="56" cy="7" r="1.8" fill="currentColor" />
        <circle cx="72" cy="7" r="0.8" fill="currentColor" />
      </svg>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M7 1 L13 7 L7 13 L1 7 Z"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <circle cx="7" cy="7" r="1.5" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 120 14"
        fill="none"
        preserveAspectRatio="none"
        className={`h-3.5 w-[60px] shrink sm:w-[120px] ${
          reversed ? "scale-x-[-1]" : ""
        }`}
      >
        <path
          d="M118 7 H80 M76 7 C72 3, 68 3, 64 7 C60 11, 56 11, 52 7"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="64" cy="7" r="1.8" fill="currentColor" />
        <circle cx="48" cy="7" r="0.8" fill="currentColor" />
      </svg>
    </div>
  );
}

function CornerFlourish({ position }) {
  // position: 'tl' | 'tr' | 'bl' | 'br'
  const rot = {
    tl: "",
    tr: "scale-x-[-1]",
    bl: "scale-y-[-1]",
    br: "scale-x-[-1] scale-y-[-1]",
  }[position];
  const placement = {
    tl: "top-2 left-2",
    tr: "top-2 right-2",
    bl: "bottom-2 left-2",
    br: "bottom-2 right-2",
  }[position];

  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      className={`absolute ${placement} ${rot} text-amber-400 pointer-events-none`}
    >
      <path
        d="M2 16 V4 H14 M4 4 L4 14 M8 6 C8 10, 12 10, 14 6"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="4" cy="4" r="1.5" fill="currentColor" />
    </svg>
  );
}

function ParchmentBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,160,23,0.08),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(56,100,168,0.10),transparent_55%)]" />
      <svg
        className="absolute top-12 right-12 w-56 h-56 text-amber-400/30"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="0.6" />
        <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="0.4" />
        <path
          d="M100 10 L100 190 M10 100 L190 100"
          stroke="currentColor"
          strokeWidth="0.3"
          strokeDasharray="2 6"
        />
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// HERO MONTAGE — jewel-tray layout
// ═══════════════════════════════════════════════════════════════════════════

function HeroMontage({ tiles }) {
  // Layered jewellery tray: 1 big + 3 stacked
  return (
    <div className="relative aspect-[5/6] sm:aspect-[6/7] w-full max-w-[560px] mx-auto">
      {/* Decorative gold rings behind */}
      <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-amber-300/40 translate-x-3 translate-y-3" />
      <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-amber-400/30 -translate-x-2 -translate-y-2" />

      {/* Main hero tile */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 rounded-[24px] overflow-hidden ring-1 ring-amber-300/70 shadow-[0_40px_80px_-30px_rgba(80,60,20,0.45)]"
      >
        <img
          src={tiles[0].image}
          alt="Featured collection — bridal necklace"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Inner gold double frame */}
        <div className="pointer-events-none absolute inset-3 ring-1 ring-amber-200/60 rounded-[18px]" />

        <CornerFlourish position="tl" />
        <CornerFlourish position="tr" />
        <CornerFlourish position="bl" />
        <CornerFlourish position="br" />

        {/* Gold medallion seal */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <Medallion />
        </div>

        {/* Caption */}
        <div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7 right-5 sm:right-7">
          <div className="text-[9.5px] uppercase tracking-[0.32em] text-amber-200/95">
            The signature
          </div>
          <div className="mt-1 marcellus italic text-2xl sm:text-3xl text-white leading-tight drop-shadow">
            Bridal Heritage
          </div>
        </div>
      </motion.div>

      {/* Floating small tiles */}
      <motion.div
        initial={{ opacity: 0, x: -20, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.18 }}
        className="absolute -left-4 sm:-left-8 bottom-12 sm:bottom-20 w-28 sm:w-36 aspect-square rounded-2xl overflow-hidden ring-2 ring-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] rotate-[-6deg]"
      >
        <img
          src={tiles[1].image}
          alt="Rings"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 ring-1 ring-amber-200/60 rounded-2xl pointer-events-none" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20, y: -20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.28 }}
        className="absolute -right-4 sm:-right-8 top-10 sm:top-16 w-24 sm:w-32 aspect-square rounded-2xl overflow-hidden ring-2 ring-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] rotate-[5deg]"
      >
        <img
          src={tiles[2].image}
          alt="Bangles"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 ring-1 ring-amber-200/60 rounded-2xl pointer-events-none" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.38 }}
        className="absolute right-6 sm:right-10 -bottom-4 sm:-bottom-6 w-24 sm:w-32 aspect-square rounded-2xl overflow-hidden ring-2 ring-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] rotate-[3deg]"
      >
        <img
          src={tiles[3].image}
          alt="Earrings"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 ring-1 ring-amber-200/60 rounded-2xl pointer-events-none" />
      </motion.div>
    </div>
  );
}

function Medallion() {
  return (
    <div className="relative h-14 w-14 sm:h-16 sm:w-16 flex items-center justify-center">
      <svg
        className="absolute inset-0 text-amber-300 animate-[spin_30s_linear_infinite]"
        viewBox="0 0 64 64"
        fill="none"
      >
        <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
      </svg>
      <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 ring-1 ring-amber-200/60 shadow-[0_8px_20px_-6px_rgba(180,120,30,0.6)]" />
      <div className="relative text-center text-white">
        <div className="marcellus italic text-[10px] leading-none">RP</div>
        <div className="marcellus italic text-[10px] leading-none">Gold</div>
        <div className="text-[6px] tracking-[0.2em] mt-0.5">1978</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TRUST MARQUEE — top ribbon
// ═══════════════════════════════════════════════════════════════════════════

function TrustMarquee() {
  const items = [
    "BIS Hallmarked",
    "HUID Tagged",
    "Live 22K Rate",
    "Trade-only SKUs",
    "24-Hour KYC",
    "Same-Day Dispatch",
    "Master Karigars · Jaipur",
  ];
  // Duplicate for seamless loop
  const loop = [...items, ...items, ...items];

  return (
    <div className="relative pt-24 sm:pt-28 lg:pt-32 -mb-2">
      <div className="relative bg-gradient-to-r from-slate-900 via-[#0f1a30] to-slate-900 py-2.5 overflow-hidden ring-y ring-amber-500/20 border-y border-amber-500/20">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="flex gap-10 sm:gap-14 animate-[scroll-x_38s_linear_infinite] whitespace-nowrap">
          {loop.map((label, i) => (
            <div
              key={`${label}-${i}`}
              className="inline-flex items-center gap-3 text-[10.5px] sm:text-[11px] uppercase tracking-[0.3em] text-amber-200/90"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" className="text-amber-400">
                <path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z" fill="currentColor" />
              </svg>
              {label}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes scroll-x {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }
      `}</style>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// VALUE RIBBON — 4 cells with icon + label + meta
// ═══════════════════════════════════════════════════════════════════════════

function ValueRibbon() {
  const cells = [
    { icon: TrendingUp, label: "Live 22K Rate", meta: "Updated daily 10:00 IST" },
    { icon: Award, label: "BIS Hallmark", meta: "HUID on every SKU" },
    { icon: ShieldCheck, label: "24-Hour KYC", meta: "Trade access fast-track" },
    { icon: Truck, label: "Same-Day Dispatch", meta: "Pan-India · insured" },
  ];

  return (
    <div className="relative">
      <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12 2xl:px-16">
        <div className="relative rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#111c33] to-[#0b1429] ring-1 ring-amber-500/20 overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,160,23,0.18),transparent_55%)]" />
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
          <div className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 divide-x divide-amber-500/15">
            {cells.map(({ icon: Icon, label, meta }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 px-5 sm:px-6 py-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-slate-900 shadow-md shadow-amber-500/30">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                    {label}
                  </div>
                  <div className="text-[11px] text-slate-300/90 truncate">
                    {meta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SECTION HEADING — ornamental
// ═══════════════════════════════════════════════════════════════════════════

function SectionHeading({ volume, kicker, title, italic, suffix, cta }) {
  return (
    <header className="mb-9 sm:mb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.32em] text-amber-700 font-semibold">
            <span className="marcellus italic text-base text-amber-600 leading-none">
              §
            </span>
            {volume} · {kicker}
          </div>
          <h2 className="mt-3 marcellus text-3xl sm:text-4xl lg:text-[44px] text-slate-900 leading-[1.05]">
            {title}{" "}
            <span className="italic gold-shimmer">{italic}</span>
            {suffix ? ` ${suffix}` : ""}
          </h2>
          <div className="mt-3 h-px w-16 bg-gradient-to-r from-amber-500 to-transparent" />
        </div>
        {cta && (
          <Link
            to={cta.to}
            className="group inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.26em] font-semibold text-slate-700 hover:text-amber-700 transition-colors self-end"
          >
            {cta.label}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUPPORTING SMALL COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

function Stat({ value, label }) {
  return (
    <div>
      <div className="marcellus italic text-3xl sm:text-4xl text-slate-900 leading-none">
        {value}
      </div>
      <div className="mt-1.5 text-[9.5px] uppercase tracking-[0.28em] text-slate-500 font-semibold">
        {label}
      </div>
    </div>
  );
}

function SealChip({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/80 ring-1 ring-amber-200/80 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-slate-700">
      <Icon className="h-3 w-3 text-amber-600" />
      {label}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SPOTLIGHT — double frame, ornamental corners, image + montage
// ═══════════════════════════════════════════════════════════════════════════

function SpotlightCard() {
  const main = previewImageFor("necklaces");
  const sideA = previewImageFor("rings");
  const sideB = previewImageFor("bangles");

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Outer double frame */}
      <div className="relative rounded-[32px] bg-gradient-to-br from-amber-200/30 via-amber-100/15 to-amber-200/30 p-1.5 ring-1 ring-amber-300/50 shadow-[0_50px_120px_-40px_rgba(80,60,20,0.4)]">
        <div className="relative rounded-[26px] overflow-hidden bg-[#fbf6ec] ring-1 ring-amber-200/60">
          {/* corner flourishes */}
          <CornerFlourish position="tl" />
          <CornerFlourish position="tr" />
          <CornerFlourish position="bl" />
          <CornerFlourish position="br" />

          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px] lg:min-h-[560px]">
            {/* Image collage — 7 cols */}
            <div className="relative order-2 lg:order-1 lg:col-span-7 grid grid-cols-3 grid-rows-3 gap-1.5 p-3 sm:p-4">
              {/* Hero photo spans 2x3 */}
              <div className="col-span-2 row-span-3 relative rounded-2xl overflow-hidden ring-1 ring-amber-200/60">
                <img
                  src={main}
                  alt="Bridal heritage main"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/30 to-transparent" />
                <div className="absolute top-3 left-3">
                  <Medallion />
                </div>
                <div className="absolute bottom-3 left-4 right-4 text-[9.5px] uppercase tracking-[0.32em] text-white/85">
                  Photographed in Jaipur · 2026
                </div>
              </div>

              <div className="col-span-1 row-span-1 relative rounded-2xl overflow-hidden ring-1 ring-amber-200/60">
                <img src={sideA} alt="Side a" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="col-span-1 row-span-1 relative rounded-2xl overflow-hidden ring-1 ring-amber-200/60">
                <img src={sideB} alt="Side b" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="col-span-1 row-span-1 relative rounded-2xl overflow-hidden ring-1 ring-amber-300/60 bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-100 flex items-center justify-center">
                <div className="text-center px-2">
                  <div className="marcellus italic text-2xl text-amber-700 leading-none">40</div>
                  <div className="mt-1 text-[8.5px] uppercase tracking-[0.24em] text-amber-700 font-semibold">
                    New<br />designs
                  </div>
                </div>
              </div>
            </div>

            {/* Copy — 5 cols */}
            <div className="relative order-1 lg:order-2 lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
              <div className="pointer-events-none absolute -top-24 -right-12 h-48 w-48 rounded-full bg-amber-200/40 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-amber-100/50 blur-3xl" />

              <div className="relative">
                <div className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.32em] text-amber-700 font-semibold">
                  <span className="marcellus italic text-base text-amber-700">§</span>
                  Featured · Vol. I
                </div>

                <ScrollwarkDivider className="mt-5 mb-6" />

                <h2 className="marcellus text-[32px] sm:text-[40px] lg:text-[46px] text-slate-900 leading-[1.05]">
                  The Bridal{" "}
                  <span className="italic gold-shimmer">Heritage</span> edit.
                </h2>

                <p className="mt-4 text-[14px] text-slate-600 leading-relaxed max-w-md">
                  Forty new heavy sets — Polki, Temple and Antique — crafted for
                  the season's grandest weddings. Trade pricing live for
                  approved retailers.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to="/catalogue/necklaces"
                    className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:via-amber-400 hover:to-amber-500 px-5 py-3 text-[12.5px] font-semibold uppercase tracking-[0.2em] text-slate-900 shadow-[0_14px_30px_-10px_rgba(212,160,23,0.55)] transition-all"
                  >
                    Explore Edit
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/register"
                    className="text-[11.5px] uppercase tracking-[0.26em] font-semibold text-slate-700 hover:text-amber-700 transition-colors border-b border-amber-400/60 hover:border-amber-700 pb-1"
                  >
                    Trade Access →
                  </Link>
                </div>

                <ScrollwarkDivider className="mt-8" reversed />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CATEGORY CARD — opulent, double frame, ornaments, multi-info
// ═══════════════════════════════════════════════════════════════════════════

function CategoryCard({ cat, index }) {
  const count = countByCategory(cat.id);
  const image = previewImageFor(cat.id);
  const numeral = ROMAN[index] || `${index + 1}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.65,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to={`/catalogue/${cat.id}`}
        className="group relative block rounded-[22px] overflow-hidden bg-gradient-to-br from-amber-200/40 via-amber-100/20 to-amber-200/40 p-[3px] ring-1 ring-amber-300/40 shadow-[0_24px_60px_-25px_rgba(80,60,20,0.35)] hover:shadow-[0_30px_70px_-25px_rgba(212,160,23,0.5)] transition-shadow"
      >
        <div className="relative rounded-[19px] overflow-hidden bg-white">
          {/* Image */}
          <div className="relative aspect-[4/5] overflow-hidden">
            {image && (
              <img
                src={image}
                alt={`${cat.label} collection`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.08]"
              />
            )}

            {/* Inner gold frame */}
            <div className="pointer-events-none absolute inset-3 rounded-2xl ring-1 ring-amber-200/40" />

            {/* Top dark wash for numeral */}
            <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/45 to-transparent" />

            {/* Numeral plate */}
            <div className="absolute top-4 left-4 flex items-center gap-2.5">
              <span className="marcellus italic text-white/95 text-3xl leading-none drop-shadow">
                {numeral}
              </span>
              <span className="h-px w-7 bg-white/70" />
              <span className="text-[9.5px] uppercase tracking-[0.32em] text-white/85 font-semibold">
                House
              </span>
            </div>

            {/* Corner flourishes (gold on dark area) */}
            <CornerFlourish position="tr" />
            <CornerFlourish position="bl" />

            {/* Bottom dark wash */}
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

            {/* Bottom caption */}
            <div className="absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
              <div className="h-px w-10 bg-amber-300/85 mb-3" />
              <h3 className="marcellus text-[28px] sm:text-[32px] text-white leading-tight drop-shadow-md">
                {cat.label}
              </h3>

              {cat.subs?.length > 0 && (
                <div className="mt-1.5 text-[10.5px] uppercase tracking-[0.22em] text-white/80 line-clamp-1">
                  {cat.subs.slice(0, 3).join(" · ")}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.26em] text-amber-200 font-semibold">
                  <Sparkles className="h-3 w-3" />
                  {count} designs
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.26em] font-semibold text-amber-200 group-hover:text-white transition-colors">
                  Discover
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>

            {/* Shine sweep */}
            <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1300ms] ease-out" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BEST-SELLER CARD — slim, B2B catalogue-style
// ═══════════════════════════════════════════════════════════════════════════

function BestSellerCard({ product, index }) {
  const { waLink } = useSiteSettings();
  const message = `Hello RP Gold, I'd like to enquire about ${product.name} (${product.sku}).`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.5,
        delay: index * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative rounded-2xl overflow-hidden bg-white ring-1 ring-amber-200/50 shadow-[0_16px_40px_-20px_rgba(80,60,20,0.25)] hover:shadow-[0_24px_60px_-20px_rgba(212,160,23,0.4)] transition-shadow"
    >
      <div className="relative aspect-square overflow-hidden bg-amber-50/40">
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        )}
        {product.badge && (
          <span className="absolute top-2 left-2 inline-flex items-center rounded-md bg-white/95 backdrop-blur px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-amber-700 ring-1 ring-amber-200">
            {product.badge}
          </span>
        )}
        <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-[1100ms] ease-out" />
      </div>

      <div className="p-2.5 sm:p-3">
        <div className="text-[8.5px] uppercase tracking-[0.22em] text-amber-700 font-semibold truncate">
          {product.purity} · {product.subcategory}
        </div>
        <h4 className="mt-0.5 marcellus text-[13.5px] sm:text-[14px] text-slate-900 line-clamp-1 leading-tight group-hover:text-amber-800 transition-colors">
          {product.name}
        </h4>
        <div className="mt-1 flex items-center justify-between text-[9.5px] text-slate-500">
          <span className="truncate">{product.sku}</span>
          <span className="shrink-0 font-semibold text-slate-700">
            {formatWeight(product.weight)}
          </span>
        </div>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200 transition-colors"
        >
          <MessageCircle className="h-3 w-3" />
          Enquire
        </a>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// THEMATIC CARD — magazine cover style
// ═══════════════════════════════════════════════════════════════════════════

function ThematicCard({ edit, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.6,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to="/catalogue"
        className="group relative block rounded-2xl overflow-hidden bg-gradient-to-br from-amber-200/40 via-amber-100/15 to-amber-200/40 p-[2px] ring-1 ring-amber-300/50 shadow-[0_20px_60px_-25px_rgba(80,60,20,0.3)] hover:shadow-[0_30px_80px_-25px_rgba(212,160,23,0.4)] transition-shadow"
      >
        <div className="relative rounded-[14px] overflow-hidden">
          <div className="relative aspect-[4/5] overflow-hidden">
            {edit.image && (
              <img
                src={edit.image}
                alt={`${edit.label} edit`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.08]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="pointer-events-none absolute inset-2.5 rounded-xl ring-1 ring-amber-200/30" />

            <CornerFlourish position="tl" />
            <CornerFlourish position="br" />

            {/* Top numeral + count */}
            <div className="absolute top-4 left-4 right-4 flex items-start justify-between text-white">
              <span className="marcellus italic text-3xl leading-none drop-shadow">
                {ROMAN[index] || index + 1}
              </span>
              <span className="text-[9.5px] uppercase tracking-[0.28em] text-amber-200/95 font-semibold">
                {edit.count} pcs
              </span>
            </div>

            {/* Bottom caption */}
            <div className="absolute inset-x-4 bottom-4">
              <div className="h-px w-10 bg-amber-300/90 mb-3" />
              <h4 className="marcellus text-xl sm:text-[24px] text-white leading-tight drop-shadow">
                {edit.label}
              </h4>
              <div className="mt-1.5 text-[10.5px] uppercase tracking-[0.22em] text-white/80">
                {edit.blurb}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// VELVET CTA — dramatic dark finale
// ═══════════════════════════════════════════════════════════════════════════

function VelvetCTA() {
  return (
    <div className="relative rounded-[36px] overflow-hidden ring-1 ring-amber-500/25 shadow-[0_50px_140px_-40px_rgba(0,0,0,0.6)]">
      {/* Layered background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1224] via-[#101a36] to-[#0a1424]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,160,23,0.25),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(56,100,168,0.25),transparent_60%)]" />

      {/* Double gold frame */}
      <div className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[28px] ring-1 ring-amber-400/30" />
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

      {/* Corner flourishes */}
      <svg
        className="absolute top-6 left-6 sm:top-8 sm:left-8 w-12 h-12 text-amber-400/80"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>
      <svg
        className="absolute top-6 right-6 sm:top-8 sm:right-8 w-12 h-12 text-amber-400/80 scale-x-[-1]"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>
      <svg
        className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 w-12 h-12 text-amber-400/80 scale-y-[-1]"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>
      <svg
        className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 w-12 h-12 text-amber-400/80 scale-x-[-1] scale-y-[-1]"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>

      <div className="relative p-10 sm:p-16 lg:p-20 text-center">
        {/* Top seal */}
        <div className="flex justify-center mb-6">
          <div className="relative h-16 w-16 sm:h-20 sm:w-20 flex items-center justify-center">
            <svg
              className="absolute inset-0 text-amber-300 animate-[spin_28s_linear_infinite]"
              viewBox="0 0 80 80"
              fill="none"
            >
              <circle cx="40" cy="40" r="38" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 4" />
            </svg>
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 ring-1 ring-amber-200/60 shadow-[0_10px_30px_-8px_rgba(180,120,30,0.7)]" />
            <div className="relative text-center text-slate-900">
              <div className="marcellus italic text-[13px] leading-none">RP</div>
              <div className="marcellus italic text-[13px] leading-none">Gold</div>
              <div className="text-[7px] tracking-[0.2em] mt-0.5 font-semibold">1978</div>
            </div>
          </div>
        </div>

        <ScrollwarkDividerLight className="mb-6 justify-center" />

        <div className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.34em] text-amber-300/95 font-semibold">
          Trade Membership · By Invitation
        </div>

        <h3 className="mt-5 marcellus text-3xl sm:text-4xl lg:text-[52px] text-white leading-[1.05] max-w-3xl mx-auto">
          An archive that{" "}
          <span className="italic gold-shimmer">only opens</span>{" "}
          <br className="hidden sm:block" />
          with a signature.
        </h3>

        <p className="mt-5 text-[14px] sm:text-[15px] text-slate-300 leading-relaxed max-w-2xl mx-auto">
          Approved retailers unlock 800+ Polki, Antique and Bridal exclusives,
          live 22K trade pricing, a dedicated WhatsApp desk and same-day
          quotations. KYC completes in under 24 hours.
        </p>

        <ScrollwarkDividerLight className="mt-7 mb-7 justify-center" reversed />

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link
            to="/register"
            className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:via-amber-400 hover:to-amber-500 px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.22em] text-slate-900 shadow-[0_20px_50px_-12px_rgba(212,160,23,0.6)] transition-all"
          >
            Request Trade Access
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-3 rounded-xl bg-white/5 ring-1 ring-white/15 hover:bg-white/10 px-7 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-slate-100 transition-colors"
          >
            Public Catalogue
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.28em] text-slate-400">
          <span>Est. 1978</span>
          <span className="text-amber-400/60">◆</span>
          <span>Mumbai</span>
          <span className="text-amber-400/60">◆</span>
          <span>Jaipur</span>
          <span className="text-amber-400/60">◆</span>
          <span>Surat</span>
        </div>
      </div>
    </div>
  );
}

function ScrollwarkDividerLight({ className = "", reversed = false }) {
  return (
    <div
      className={`flex items-center gap-3 text-amber-300 ${className}`}
    >
      <svg
        viewBox="0 0 120 14"
        fill="none"
        preserveAspectRatio="none"
        className={`h-3.5 w-[60px] shrink sm:w-[120px] ${
          reversed ? "scale-x-[-1]" : ""
        }`}
      >
        <path
          d="M2 7 H40 M44 7 C48 3, 52 3, 56 7 C60 11, 64 11, 68 7"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="56" cy="7" r="1.8" fill="currentColor" />
      </svg>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 1 L13 7 L7 13 L1 7 Z" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="7" cy="7" r="1.5" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 120 14"
        fill="none"
        preserveAspectRatio="none"
        className={`h-3.5 w-[60px] shrink sm:w-[120px] ${
          reversed ? "scale-x-[-1]" : ""
        }`}
      >
        <path
          d="M118 7 H80 M76 7 C72 3, 68 3, 64 7 C60 11, 56 11, 52 7"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="64" cy="7" r="1.8" fill="currentColor" />
      </svg>
    </div>
  );
}
