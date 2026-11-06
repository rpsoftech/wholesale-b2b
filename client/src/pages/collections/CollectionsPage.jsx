import { useMemo } from "react";
import { Link } from "react-router-dom";
import { cdnImg } from "../../utils/cdnImage";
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
import PageHero from "../../components/home/PageHero";
import SectionHead from "../../components/home/SectionHead";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { previewImageFor } from "../../components/catalogue/_data";
import ProductPlaceholder from "../../components/catalogue/ProductPlaceholder";
import { useCatalogueFacets } from "../../lib/useCatalogueFacets";
import { categoryImage, useHomeProducts } from "../../components/home/homeData";

// Live picks for the "Most loved" grid — bestsellers first, else the newest.
const BESTSELLER_PARAMS = { limit: 6, page: 1, isBestSeller: true };
const NEWEST_PARAMS = { limit: 6, page: 1, sort: "newest" };

const CONTAINER = "mx-auto w-full px-5 sm:px-10 lg:px-15";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const THEMATIC_EDITS = [
  {
    slug: "polki",
    label: "Polki Heritage",
    blurb: "Uncut diamonds · 22K mount",
  },
  {
    slug: "antique",
    label: "The Antique Vault",
    blurb: "Old-world finish · modern wear",
  },
  {
    slug: "diamond",
    label: "Diamond Atelier",
    blurb: "18K casting · brilliant cut",
  },
  {
    slug: "bridal",
    label: "Bridal · Spring '26",
    blurb: "Heavy sets · wedding-ready",
  },
];

const HERITAGE_STATS = [
  { value: "1978", label: "Established" },
  { value: "47", label: "Years of craft" },
  { value: "12", label: "Master karigars" },
  { value: "1000+", label: "Trade partners" },
];

export default function CollectionsPage() {
  // Editorial mood imagery only — these themes are brand storytelling, not
  // product filters, so no piece counts are claimed.
  const thematicWithCount = useMemo(
    () =>
      THEMATIC_EDITS.map((t, i) => ({
        ...t,
        image: previewImageFor(["necklaces", "bangles", "rings", "earrings"][i]),
      })),
    []
  );

  const { facets } = useCatalogueFacets();
  const categories = facets?.categories || [];

  // Live products: bestsellers when admins have flagged some, else newest.
  const flagged = useHomeProducts(BESTSELLER_PARAMS);
  const newest = useHomeProducts(NEWEST_PARAMS);
  const bestSellers = flagged.products.length > 0 ? flagged.products : newest.products;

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

      {/* ─────────────────────────────── Page hero ─────────────────────────────── */}
      <PageHero
        align="left"
        eyebrow="Est. 1978 · Mumbai"
        title="The"
        accent="Collections."
        desc="Houses of craft, curated editorials and one uninterrupted lineage since 1978. Every piece carries a BIS hallmark, HUID tag and the day's certified 22K trade rate — purpose-built for retailers who weigh provenance before price."
        crumbs={[{ label: "Home", to: "/" }, { label: "Collections" }]}
      >
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            {/* Stats trio */}
            <dl className="grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-xl bg-white/10">
              <Stat
                value={facets?.total ? facets.total.toLocaleString("en-IN") : "—"}
                label="Designs"
              />
              <Stat value={categories.length || "—"} label="Houses" />
              <Stat value="1978" label="Heritage" />
            </dl>

            {/* Seal row */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <SealChip icon={Award} label="BIS Hallmarked" />
              <SealChip icon={ShieldCheck} label="HUID Tagged" />
              <SealChip icon={Gem} label="Trade Pricing" />
            </div>
          </div>

          {/* Image montage column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative px-4 pb-6 sm:px-8 lg:col-span-6"
          >
            <HeroMontage tiles={heroMontage} />
          </motion.div>
        </div>
      </PageHero>

      {/* ───────────────────────── Trust value ribbon ─────────────────────────── */}
      <ValueRibbon />

      {/* ────────────────────────── Featured spotlight ────────────────────────── */}
      <section className="relative bg-white py-16 sm:py-20 lg:py-24">
        <div className={CONTAINER}>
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
      <section className="relative bg-ivory py-16 sm:py-20 lg:py-24">
        <div className={CONTAINER}>
          <SectionHeading
            volume="Vol. II"
            kicker="The Houses"
            title="Browse by"
            italic="craft."
            cta={{ to: "/catalogue", label: "Complete Archive" }}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
            {categories.map((cat, i) => (
              <CategoryCard key={cat.slug} cat={cat} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── Best-sellers carousel ──────────────────────── */}
      <section className="relative bg-white py-16 sm:py-20 lg:py-24">
        <div className={CONTAINER}>
          <SectionHeading
            volume="Vol. III"
            kicker="Most Loved"
            title="By our"
            italic="retailers."
            cta={{ to: "/catalogue", label: "Full Catalogue" }}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {bestSellers.map((p, i) => (
              <BestSellerCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────────── Editorials ─────────────────────────────── */}
      <section className="relative bg-ivory py-16 sm:py-20 lg:py-24">
        <div className={CONTAINER}>
          <SectionHeading
            volume="Vol. IV"
            kicker="Curated Editorials"
            title="Hand-picked"
            italic="themes."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {thematicWithCount.map((t, i) => (
              <ThematicCard key={t.slug} edit={t} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────────────── Heritage numbers ──────────────────────────── */}
      <section className="relative overflow-hidden bg-ink py-16 text-white sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

        <div className={`relative ${CONTAINER}`}>
          <SectionHead
            dark
            className="mb-10 sm:mb-12"
            eyebrow="The Atelier"
            title="A house built by"
            accent={<span className="italic">hand.</span>}
          />

          <div className="relative mx-auto grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 lg:grid-cols-4">
            {HERITAGE_STATS.map((s) => (
              <div
                key={s.label}
                className="relative bg-ink px-3 py-7 text-center sm:py-8"
              >
                <div className="marcellus text-[34px] leading-none text-gold-bright sm:text-[52px]">
                  {s.value}
                </div>
                <div className="mt-2.5 text-[11px] uppercase tracking-[0.24em] text-white/55">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── Velvet dark trade CTA ──────────────────────── */}
      <section className="relative bg-white py-16 sm:py-20 lg:py-24">
        <div className={CONTAINER}>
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
      className={`flex items-center justify-start gap-3 text-gold ${className}`}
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
      className={`absolute ${placement} ${rot} text-gold-bright pointer-events-none`}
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

// ═══════════════════════════════════════════════════════════════════════════
// HERO MONTAGE — jewel-tray layout
// ═══════════════════════════════════════════════════════════════════════════

function HeroMontage({ tiles }) {
  // Layered jewellery tray: 1 big + 3 stacked
  return (
    <div className="relative mx-auto aspect-[5/6] w-full max-w-[480px] sm:aspect-[6/7]">
      {/* Decorative gold rings behind */}
      <div className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-xl ring-1 ring-gold-bright/30" />
      <div className="pointer-events-none absolute inset-0 -translate-x-2 -translate-y-2 rounded-xl ring-1 ring-gold-bright/20" />

      {/* Main hero tile */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 overflow-hidden rounded-xl bg-champagne shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] ring-1 ring-gold-bright/40"
      >
        <img
          src={cdnImg(tiles[0].image, 900)}
          alt="Featured collection — bridal necklace"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />

        {/* Inner gold double frame */}
        <div className="pointer-events-none absolute inset-3 rounded-xl ring-1 ring-gold-pale/50" />

        <CornerFlourish position="tl" />
        <CornerFlourish position="tr" />
        <CornerFlourish position="bl" />
        <CornerFlourish position="br" />

        {/* Gold medallion seal */}
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <Medallion />
        </div>

        {/* Caption */}
        <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
          <div className="text-[10px] uppercase tracking-[0.32em] text-gold-bright">
            The signature
          </div>
          <div className="marcellus mt-1 text-2xl italic leading-tight text-white drop-shadow sm:text-3xl">
            Bridal Heritage
          </div>
        </div>
      </motion.div>

      {/* Floating small tiles */}
      <motion.div
        initial={{ opacity: 0, x: -20, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.18 }}
        className="absolute -left-4 bottom-12 aspect-square w-24 rotate-[-6deg] overflow-hidden rounded-xl bg-champagne shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] ring-2 ring-white/90 sm:-left-8 sm:bottom-20 sm:w-32"
      >
        <img
          src={cdnImg(tiles[1].image, 300)}
          alt="Rings"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gold-pale/50" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20, y: -20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.28 }}
        className="absolute -right-4 top-10 aspect-square w-20 rotate-[5deg] overflow-hidden rounded-xl bg-champagne shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] ring-2 ring-white/90 sm:-right-8 sm:top-16 sm:w-28"
      >
        <img
          src={cdnImg(tiles[2].image, 300)}
          alt="Bangles"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gold-pale/50" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.38 }}
        className="absolute -bottom-4 right-6 aspect-square w-20 rotate-[3deg] overflow-hidden rounded-xl bg-champagne shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] ring-2 ring-white/90 sm:-bottom-6 sm:right-10 sm:w-28"
      >
        <img
          src={cdnImg(tiles[3].image, 300)}
          alt="Earrings"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gold-pale/50" />
      </motion.div>
    </div>
  );
}

function Medallion() {
  return (
    <div className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
      <svg
        className="absolute inset-0 animate-[spin_30s_linear_infinite] text-gold-bright"
        viewBox="0 0 64 64"
        fill="none"
      >
        <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
      </svg>
      <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-gold-pale via-gold-bright to-gold shadow-[0_8px_20px_-6px_rgba(27,22,17,0.5)] ring-1 ring-gold-pale/60" />
      <div className="relative text-center text-ink">
        <div className="marcellus text-[10px] italic leading-none">RP</div>
        <div className="marcellus text-[10px] italic leading-none">Gold</div>
        <div className="mt-0.5 text-[6px] font-semibold tracking-[0.2em]">1978</div>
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
    <div className="relative -mb-2 pt-24 sm:pt-28 lg:pt-32">
      <div className="relative overflow-hidden border-y border-gold-bright/20 bg-ink py-2.5">
        <div className="flex animate-[scroll-x_38s_linear_infinite] gap-10 whitespace-nowrap sm:gap-14">
          {loop.map((label, i) => (
            <div
              key={`${label}-${i}`}
              className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-gold-bright"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" className="text-gold-bright">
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
    <div className="relative border-b border-line bg-ivory">
      <div className={CONTAINER}>
        <div className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {cells.map(({ icon: Icon, label, meta }) => (
            <div
              key={label}
              className="flex min-w-0 items-center gap-3 bg-ivory px-3 py-5 sm:gap-3.5 sm:px-6 sm:py-6"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[11.5px] font-medium uppercase tracking-[0.18em] text-ink sm:text-[12px]">
                  {label}
                </div>
                <div className="truncate text-[12px] text-muted-ink">
                  {meta}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SECTION HEADING — shared SectionHead + optional archive link
// ═══════════════════════════════════════════════════════════════════════════

function SectionHeading({ volume, kicker, title, italic, suffix, cta }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-12">
      <SectionHead
        align="left"
        eyebrow={`${volume} · ${kicker}`}
        title={title}
        accent={
          <>
            <span className="italic">{italic}</span>
            {suffix ? <span className="text-ink">{` ${suffix}`}</span> : ""}
          </>
        }
      />
      {cta && (
        <Link
          to={cta.to}
          className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.22em] text-ink transition-colors hover:border-gold hover:text-gold"
        >
          {cta.label}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </header>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUPPORTING SMALL COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

function Stat({ value, label }) {
  return (
    <div className="min-w-0 bg-ink px-3 py-5 sm:px-4">
      <div className="marcellus text-2xl leading-none text-gold-bright tabular-nums sm:text-4xl">
        {value}
      </div>
      <div className="mt-2 text-[10.5px] uppercase tracking-[0.24em] text-white/55">
        {label}
      </div>
    </div>
  );
}

function SealChip({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white/80">
      <Icon className="h-3 w-3 text-gold-bright" />
      {label}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SPOTLIGHT — framed panel, ornamental corners, image + montage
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
      <div className="relative overflow-hidden rounded-xl border border-line bg-ivory">
        <div className="grid min-h-[480px] grid-cols-1 lg:min-h-[560px] lg:grid-cols-12">
          {/* Image collage — 7 cols */}
          <div className="relative order-2 grid grid-cols-3 grid-rows-3 gap-1.5 p-3 sm:p-4 lg:order-1 lg:col-span-7">
            {/* Hero photo spans 2x3 */}
            <div className="relative col-span-2 row-span-3 overflow-hidden rounded-xl bg-champagne ring-1 ring-line">
              <img
                src={cdnImg(main, 900)}
                alt="Bridal heritage main"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-ink/40 to-transparent" />
              <div className="absolute left-3 top-3">
                <Medallion />
              </div>
              <div className="absolute bottom-3 left-4 right-4 text-[10px] uppercase tracking-[0.32em] text-white/85">
                Photographed in Jaipur · 2026
              </div>
            </div>

            <div className="relative col-span-1 row-span-1 overflow-hidden rounded-xl bg-champagne ring-1 ring-line">
              <img src={cdnImg(sideA, 400)} alt="Side a" className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <div className="relative col-span-1 row-span-1 overflow-hidden rounded-xl bg-champagne ring-1 ring-line">
              <img src={cdnImg(sideB, 400)} alt="Side b" className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <div className="relative col-span-1 row-span-1 flex items-center justify-center overflow-hidden rounded-xl bg-ink ring-1 ring-line">
              <div className="px-2 text-center">
                <div className="marcellus text-2xl italic leading-none text-gold-bright">40</div>
                <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.24em] text-white/70">
                  New<br />designs
                </div>
              </div>
            </div>
          </div>

          {/* Copy — 5 cols */}
          <div className="relative order-1 flex flex-col justify-center p-7 sm:p-12 lg:order-2 lg:col-span-5 lg:p-14">
            <div className="pointer-events-none absolute -right-12 -top-24 h-48 w-48 rounded-full bg-gold-pale/50 blur-3xl" />

            <div className="relative">
              <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
                Featured · Vol. I
              </div>

              <ScrollwarkDivider className="mb-6 mt-5" />

              <h2 className="marcellus text-[32px] leading-[1.08] text-ink sm:text-[40px] lg:text-[46px]">
                The Bridal{" "}
                <span className="italic text-gold">Heritage</span> edit.
              </h2>

              <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted-ink sm:text-[15px]">
                Forty new heavy sets — Polki, Temple and Antique — crafted for
                the season's grandest weddings. Trade pricing live for
                approved retailers.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/catalogue/necklaces"
                  className="inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3 text-[12.5px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-soft"
                >
                  Explore Edit
                  <ArrowRight className="h-3.5 w-3.5 text-gold-bright" />
                </Link>
                <Link
                  to="/login"
                  className="border-b border-gold/50 pb-1 text-[11.5px] font-medium uppercase tracking-[0.26em] text-ink transition-colors hover:border-gold hover:text-gold"
                >
                  Retailer Login →
                </Link>
              </div>

              <ScrollwarkDivider className="mt-8" reversed />
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CATEGORY CARD — framed photo card with numeral + caption
// ═══════════════════════════════════════════════════════════════════════════

function CategoryCard({ cat, index }) {
  const count = cat.productCount || 0;
  const image = categoryImage(cat);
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
        to={`/catalogue/${cat.slug}`}
        className="group relative block overflow-hidden rounded-xl bg-champagne ring-1 ring-line transition-all duration-300 hover:shadow-[0_18px_38px_-16px_rgba(27,22,17,0.25)] hover:ring-gold/60"
      >
        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden">
          {image && (
            <img
              src={cdnImg(image, 700)}
              alt={`${cat.name} collection`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
            />
          )}

          {/* Inner gold frame */}
          <div className="pointer-events-none absolute inset-3 rounded-xl ring-1 ring-gold-pale/40" />

          {/* Top dark wash for numeral */}
          <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-ink/50 to-transparent" />

          {/* Numeral plate */}
          <div className="absolute left-4 top-4 flex items-center gap-2.5">
            <span className="marcellus text-3xl italic leading-none text-white/95 drop-shadow">
              {numeral}
            </span>
            <span className="h-px w-7 bg-white/70" />
            <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-white/85">
              House
            </span>
          </div>

          {/* Corner flourishes (gold on dark area) */}
          <CornerFlourish position="tr" />
          <CornerFlourish position="bl" />

          {/* Bottom dark wash */}
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />

          {/* Bottom caption */}
          <div className="absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
            <div className="mb-3 h-px w-10 bg-gold-bright transition-all duration-300 group-hover:w-16" />
            <h3 className="marcellus text-[28px] leading-tight text-white drop-shadow-md transition-colors group-hover:text-gold-pale sm:text-[32px]">
              {cat.name}
            </h3>

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold-bright">
                <Sparkles className="h-3 w-3" />
                {count.toLocaleString("en-IN")} {count === 1 ? "design" : "designs"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold-bright transition-colors group-hover:text-white">
                Discover
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>

          {/* Shine sweep */}
          <span className="pointer-events-none absolute -inset-x-1/2 -top-1/2 h-[200%] w-1/2 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-[1300ms] ease-out group-hover:translate-x-[300%]" />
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
  const fv = product.firstVariant;
  const weight = Number(fv?.grossWeight);
  const href = `/catalogue/${product.slug || product.sku}`;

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
      className="group relative overflow-hidden rounded-xl bg-white ring-1 ring-line transition-all duration-300 hover:shadow-[0_18px_38px_-16px_rgba(27,22,17,0.25)] hover:ring-gold/60"
    >
      <Link to={href} className="relative block aspect-square overflow-hidden bg-champagne">
        {product.image ? (
          <img
            src={cdnImg(product.image, 640)}
            alt={product.altText || product.name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <ProductPlaceholder category={product.category?.name} sku={product.sku} />
        )}
        {product.isBestSeller && (
          <span className="absolute left-2 top-2 inline-flex items-center rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-gold ring-1 ring-line">
            Bestseller
          </span>
        )}
        {product.available === false && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
            Out of stock
          </span>
        )}
      </Link>

      <div className="p-2.5 sm:p-3">
        <div className="truncate text-[9.5px] font-medium uppercase tracking-[0.22em] text-gold">
          {[fv?.purityName, product.category?.name].filter(Boolean).join(" · ") || "RP Gold"}
        </div>
        <Link to={href}>
          <h4 className="marcellus mt-0.5 line-clamp-1 text-[13.5px] leading-tight text-ink transition-colors group-hover:text-gold sm:text-[14px]">
            {product.name}
          </h4>
        </Link>
        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-muted-ink">
          <span className="truncate font-semibold text-ink/80">{product.sku}</span>
          {Number.isFinite(weight) && weight > 0 && (
            <span className="shrink-0">{weight.toFixed(2)} g</span>
          )}
        </div>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-full bg-ink px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-ink-soft"
        >
          <MessageCircle className="h-3 w-3 text-gold-bright" />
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
        className="group relative block overflow-hidden rounded-xl bg-champagne ring-1 ring-line transition-all duration-300 hover:shadow-[0_18px_38px_-16px_rgba(27,22,17,0.25)] hover:ring-gold/60"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          {edit.image && (
            <img
              src={cdnImg(edit.image, 700)}
              alt={`${edit.label} edit`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
          <div className="pointer-events-none absolute inset-2.5 rounded-xl ring-1 ring-gold-pale/30" />

          <CornerFlourish position="tl" />
          <CornerFlourish position="br" />

          {/* Top numeral + count */}
          <div className="absolute left-4 right-4 top-4 flex items-start justify-between text-white">
            <span className="marcellus text-3xl italic leading-none drop-shadow">
              {ROMAN[index] || index + 1}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-gold-bright">
              Editorial
            </span>
          </div>

          {/* Bottom caption */}
          <div className="absolute inset-x-4 bottom-4">
            <div className="mb-3 h-px w-10 bg-gold-bright transition-all duration-300 group-hover:w-16" />
            <h4 className="marcellus text-xl leading-tight text-white drop-shadow transition-colors group-hover:text-gold-pale sm:text-[24px]">
              {edit.label}
            </h4>
            <div className="mt-1.5 text-[10.5px] uppercase tracking-[0.22em] text-white/80">
              {edit.blurb}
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
    <div className="relative overflow-hidden rounded-xl bg-ink">
      {/* Layered background */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      {/* Gold frame */}
      <div className="pointer-events-none absolute inset-4 rounded-xl ring-1 ring-gold-bright/20 sm:inset-6" />

      {/* Corner flourishes */}
      <svg
        className="absolute left-6 top-6 h-12 w-12 text-gold-bright/70 sm:left-8 sm:top-8"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>
      <svg
        className="absolute right-6 top-6 h-12 w-12 scale-x-[-1] text-gold-bright/70 sm:right-8 sm:top-8"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>
      <svg
        className="absolute bottom-6 left-6 h-12 w-12 scale-y-[-1] text-gold-bright/70 sm:bottom-8 sm:left-8"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>
      <svg
        className="absolute bottom-6 right-6 h-12 w-12 scale-x-[-1] scale-y-[-1] text-gold-bright/70 sm:bottom-8 sm:right-8"
        viewBox="0 0 40 40"
        fill="none"
      >
        <path d="M2 18 V4 H18 M6 4 L6 16 M10 8 C10 12, 14 12, 16 8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      </svg>

      <div className="relative p-10 text-center sm:p-16 lg:p-20">
        {/* Top seal */}
        <div className="mb-6 flex justify-center">
          <div className="relative flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20">
            <svg
              className="absolute inset-0 animate-[spin_28s_linear_infinite] text-gold-bright"
              viewBox="0 0 80 80"
              fill="none"
            >
              <circle cx="40" cy="40" r="38" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 4" />
            </svg>
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-gold-pale via-gold-bright to-gold shadow-[0_10px_30px_-8px_rgba(201,163,90,0.5)] ring-1 ring-gold-pale/60" />
            <div className="relative text-center text-ink">
              <div className="marcellus text-[13px] italic leading-none">RP</div>
              <div className="marcellus text-[13px] italic leading-none">Gold</div>
              <div className="mt-0.5 text-[7px] font-semibold tracking-[0.2em]">1978</div>
            </div>
          </div>
        </div>

        <ScrollwarkDividerLight className="mb-6 justify-center" />

        <div className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
          Trade Membership · By Invitation
        </div>

        <h3 className="marcellus mx-auto mt-5 max-w-3xl text-3xl leading-[1.08] text-white sm:text-4xl lg:text-[52px]">
          An archive that{" "}
          <span className="italic text-gold-bright">only opens</span>{" "}
          <br className="hidden sm:block" />
          with a signature.
        </h3>

        <p className="mx-auto mt-5 max-w-2xl text-[14px] leading-relaxed text-white/65 sm:text-[15px]">
          Approved retailers unlock 800+ Polki, Antique and Bridal exclusives,
          live 22K trade pricing, a dedicated WhatsApp desk and same-day
          quotations. KYC completes in under 24 hours.
        </p>

        <ScrollwarkDividerLight className="mb-7 mt-7 justify-center" reversed />

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/login"
            className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-b from-gold-bright to-gold px-7 py-3.5 text-[13px] font-semibold uppercase tracking-[0.2em] text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45"
          >
            Retailer Login
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-3 rounded-full border border-white/25 px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-white/10"
          >
            Public Catalogue
            <ChevronRight className="h-4 w-4 text-gold-bright" />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10.5px] uppercase tracking-[0.28em] text-white/45">
          <span>Est. 1978</span>
          <span className="text-gold-bright/60">◆</span>
          <span>Mumbai</span>
          <span className="text-gold-bright/60">◆</span>
          <span>Jaipur</span>
          <span className="text-gold-bright/60">◆</span>
          <span>Surat</span>
        </div>
      </div>
    </div>
  );
}

function ScrollwarkDividerLight({ className = "", reversed = false }) {
  return (
    <div
      className={`flex items-center gap-3 text-gold-bright ${className}`}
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
