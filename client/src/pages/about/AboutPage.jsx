import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useMotionValue, animate } from "framer-motion";
import {
  Crown,
  Sparkles,
  ShieldCheck,
  Award,
  MapPin,
  Calendar,
  Gem,
  ArrowRight,
  Quote,
  CheckCircle2,
  BadgeCheck,
  Hammer,
  Store,
  Hand,
  Lock,
  Scale,
  Compass,
  Truck,
  ScanLine,
  Coins,
  Mountain,
  ChevronRight,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import { useSiteSettings } from "../../context/SiteSettingsContext";

export default function AboutPage() {
  return (
    <HomeLayout>
      <Hero />
      <Manifesto />
      <Pillars />
      <Provenance />
      <NumbersBento />
      <RetailerPromise />
      <TrustHallmarks />
      <ShowroomCTA />
    </HomeLayout>
  );
}

/* ──────────────────────────────────────────────────────────────────
   HERO — split layout with vault meter + brand promise marquee
   ────────────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="relative pt-24 sm:pt-28 lg:pt-36 pb-10 sm:pb-14 lg:pb-16 overflow-hidden">
      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-32 h-[36rem] w-[36rem] rounded-full bg-sky-300/30 blur-3xl float-orb-slow" />
        <div className="absolute top-1/3 -right-32 h-[32rem] w-[32rem] rounded-full bg-amber-200/35 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-sky-200/25 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[11px] sm:text-[12px] text-slate-500 mb-4"
        >
          <Link to="/" className="hover:text-amber-700 transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <span className="text-slate-700 font-medium">About</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: headline + tagline */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-5">
              <Sparkles className="h-3 w-3" />
              About RP Gold · Est. 1978
            </div>

            <h1 className="marcellus text-[2rem] sm:text-5xl lg:text-6xl xl:text-7xl text-slate-800 leading-[1.05] tracking-tight">
              We don't sell gold.
              <br />
              We sell{" "}
              <span className="gold-shimmer italic">certainty.</span>
            </h1>

            <p className="mt-4 sm:mt-6 text-[13.5px] sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Four decades. Three generations. One vault in the heart of
              Karol Bagh. RP Gold supplies <strong>1,200+ retail
              jewellers</strong> across India with bullion, hand-finished
              jewellery, and bridal collections — every gram weighed,
              hallmarked, and recorded twice.
            </p>

            {/* Quick fact strip */}
            <div className="mt-6 sm:mt-7 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-2xl">
              <FactPill icon={Calendar} value="47 yrs" label="In trade" />
              <FactPill icon={Store} value="1,200+" label="Retailers" />
              <FactPill icon={Gem} value="800+" label="Live SKUs" />
              <FactPill icon={ShieldCheck} value="BIS+HUID" label="Certified" />
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                to="/register"
                className="btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-medium text-white shadow-lg shadow-amber-500/30"
              >
                Apply as retailer
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#provenance"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/80 ring-1 ring-slate-200 hover:bg-white hover:ring-amber-300 px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-medium text-slate-700 transition-all"
              >
                See our chain of custody
                <ChevronRight className="h-4 w-4 text-amber-600" />
              </a>
            </div>
          </motion.div>

          {/* Right: Vault meter card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <VaultMeterCard />
          </motion.div>
        </div>

        {/* Marquee strip */}
        <PromiseTicker />
      </div>
    </section>
  );
}

function FactPill({ icon: Icon, value, label }) {
  return (
    <div className="rounded-xl bg-white/70 ring-1 ring-white/80 px-2.5 sm:px-3 py-2 sm:py-2.5">
      <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className="marcellus text-base sm:text-lg lg:text-xl text-slate-800 leading-tight mt-0.5">
        {value}
      </div>
    </div>
  );
}

function VaultMeterCard() {
  // Live rate placeholder values
  const rates = [
    { purity: "24K", per10g: "₹ 76,420", trend: "+0.32%", tone: "from-amber-300 to-amber-500" },
    { purity: "22K", per10g: "₹ 70,070", trend: "+0.28%", tone: "from-amber-200 to-yellow-500" },
    { purity: "18K", per10g: "₹ 57,310", trend: "+0.21%", tone: "from-yellow-200 to-amber-400" },
    { purity: "Ag 999", per10g: "₹ 95,830/kg", trend: "+0.18%", tone: "from-slate-200 to-slate-400" },
  ];

  return (
    <div className="relative rounded-3xl glass-premium gold-edge p-5 sm:p-6 overflow-hidden">
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-amber-300/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-sky-300/30 blur-2xl" />

      {/* Header */}
      <div className="relative flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/40">
            <span className="absolute inset-0 rounded-xl bg-amber-400/40 blur pulse-ring" />
            <Lock className="relative h-5 w-5" />
          </div>
          <div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-700">
              The Vault
            </div>
            <div className="marcellus text-base sm:text-lg text-slate-800 leading-tight">
              Live rate desk
            </div>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 ring-1 ring-emerald-200 px-2 py-1 text-[10px] font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 blink-dot" />
          Live
        </div>
      </div>

      {/* Rate rows */}
      <ul className="relative space-y-2">
        {rates.map((r, i) => (
          <motion.li
            key={r.purity}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 * i }}
            className="group flex items-center gap-3 rounded-xl bg-white/70 ring-1 ring-white/80 hover:ring-amber-300/70 px-3 py-2.5 transition-all"
          >
            <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-gradient-to-br ${r.tone} flex items-center justify-center shrink-0 shadow-sm`}>
              <Coins className="h-4 w-4 text-white drop-shadow" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                {r.purity}
              </div>
              <div className="marcellus text-[15px] sm:text-base text-slate-800 leading-tight">
                {r.per10g}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold text-emerald-700">
                {r.trend}
              </div>
              <div className="text-[9px] text-slate-400">Today</div>
            </div>
          </motion.li>
        ))}
      </ul>

      {/* Footer caption */}
      <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-white/60">
        <div className="text-[10px] text-slate-500">
          Updated every 60 sec · IBJA reference
        </div>
        <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
          <Scale className="h-3 w-3" />
          Weighed twice
        </div>
      </div>
    </div>
  );
}

function PromiseTicker() {
  const tokens = [
    "Purity",
    "Craft",
    "Trust",
    "Trade",
    "Heritage",
    "Provenance",
    "Hallmark",
    "Vault-sealed",
  ];
  const list = [...tokens, ...tokens];
  return (
    <div className="mt-10 sm:mt-14 lg:mt-16 relative overflow-hidden rounded-2xl gold-edge bg-gradient-to-r from-amber-50/50 via-white/50 to-amber-50/50 py-3 sm:py-4">
      <div className="marquee-track flex items-center gap-8 sm:gap-12 whitespace-nowrap">
        {list.map((t, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-3 marcellus text-base sm:text-lg lg:text-xl text-slate-700"
          >
            {t}
            <span className="inline-block h-1 w-1 rounded-full bg-amber-500" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   MANIFESTO — large pull-quote with vertical gold thread
   ────────────────────────────────────────────────────────────────── */
function Manifesto() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <section ref={ref} className="relative py-14 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12">
          {/* Left: vertical thread + label */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="lg:col-span-3"
          >
            <div className="sticky top-28 flex lg:flex-col gap-3 lg:gap-4">
              <div className="relative">
                <span className="hidden lg:block absolute top-0 left-1/2 -translate-x-1/2 h-24 w-px bg-gradient-to-b from-amber-500 to-transparent" />
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30">
                  <Quote className="h-5 w-5" />
                </div>
              </div>
              <div className="leading-tight">
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-700">
                  Our manifesto
                </div>
                <div className="marcellus text-lg sm:text-xl text-slate-800 mt-1">
                  Three signatures.
                </div>
                <div className="marcellus italic text-amber-700 text-base sm:text-lg">
                  One gram.
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: quote + narrative */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-9"
          >
            <h2 className="marcellus text-[1.5rem] sm:text-3xl lg:text-5xl text-slate-800 leading-[1.2] sm:leading-[1.18]">
              Every gram leaves our vault with{" "}
              <span className="gold-shimmer italic">three signatures.</span>{" "}
              The assayer who tested it. The artisan who shaped it. The
              partner who carries it to your counter.
            </h2>

            <div className="mt-6 sm:mt-8 grid sm:grid-cols-3 gap-4 sm:gap-5">
              <ManifestoNote
                icon={ScanLine}
                title="Assayed twice"
                body="Every bar weighed at intake and again at dispatch. No exceptions, no quiet variances."
              />
              <ManifestoNote
                icon={Hammer}
                title="Hand-finished"
                body="Karigars on-site in our Karol Bagh workshop. We don't outsource the soul."
              />
              <ManifestoNote
                icon={BadgeCheck}
                title="Trade-trusted"
                body="Retailers' enquiries answered on WhatsApp, lots dispatched against signed memos."
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ManifestoNote({ icon: Icon, title, body }) {
  return (
    <div className="rounded-2xl glass-soft p-4 sm:p-5">
      <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 ring-1 ring-amber-200 text-amber-700">
        <Icon className="h-4 w-4" />
      </div>
      <h3 className="mt-3 marcellus text-lg text-slate-800 leading-tight">
        {title}
      </h3>
      <p className="mt-1.5 text-[12.5px] sm:text-[13px] text-slate-600 leading-relaxed">
        {body}
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   PILLARS — Bullion / Jewellery / Wholesale (asymmetric cards)
   ────────────────────────────────────────────────────────────────── */
function Pillars() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const pillars = [
    {
      tag: "01",
      title: "Bullion",
      sub: "Bars · Coins · Investment",
      body: "999.9 and 995 fine bars from MMTC and Augmont. Sealed, sequence-numbered, and stored in our certified vault until you call dispatch.",
      features: ["MMTC · Augmont sourced", "Sequence-numbered seals", "Cash on weigh-out"],
      icon: Coins,
      tone: "from-amber-200/60 via-yellow-100/40 to-amber-50/60",
      align: "lg:-translate-y-2",
    },
    {
      tag: "02",
      title: "Jewellery",
      sub: "Bridal · Antique · Polki",
      body: "800+ in-house designs in 22K and 18K. From everyday daily-wear to heirloom-grade Polki sets — finished by karigars who've been with us since 2002.",
      features: ["In-house workshop", "Made-to-order on memo", "BIS + HUID hallmark"],
      icon: Gem,
      tone: "from-orange-100/60 via-amber-100/40 to-yellow-50/60",
      align: "lg:translate-y-3",
    },
    {
      tag: "03",
      title: "Wholesale",
      sub: "Retailer-only trade",
      body: "KYC-verified retailers unlock trade pricing, exclusive SKUs, and a dedicated WhatsApp desk. Memos, exchanges, and lot sales handled by name.",
      features: ["KYC in 24 hrs", "Dedicated trade desk", "Memo + exchange terms"],
      icon: Store,
      tone: "from-sky-100/60 via-blue-50/40 to-sky-50/60",
      align: "lg:-translate-y-2",
    },
  ];

  return (
    <section ref={ref} className="relative py-14 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
            <Sparkles className="h-3 w-3" />
            What we do
          </div>
          <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.12]">
            Three pillars.{" "}
            <span className="gold-shimmer italic">One ledger.</span>
          </h2>
          <p className="mt-3 text-[13px] sm:text-sm text-slate-600 max-w-xl leading-relaxed">
            Bullion, jewellery, and the trade desk that ties them together —
            every transaction logged in the same vault book since 1978.
          </p>
        </motion.div>

        <div className="mt-8 sm:mt-10 lg:mt-12 grid md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] }}
              className={`relative rounded-3xl gold-edge glass-soft p-5 sm:p-6 lg:p-7 overflow-hidden transition-transform hover:-translate-y-1 ${p.align}`}
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${p.tone}`}
              />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/30">
                    <p.icon className="h-5 w-5" />
                  </div>
                  <span className="marcellus text-3xl text-amber-700/40 italic leading-none">
                    {p.tag}
                  </span>
                </div>

                <h3 className="mt-5 marcellus text-2xl sm:text-3xl text-slate-800 leading-tight">
                  {p.title}
                </h3>
                <div className="mt-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
                  {p.sub}
                </div>

                <p className="mt-4 text-[13px] sm:text-sm text-slate-600 leading-relaxed">
                  {p.body}
                </p>

                <ul className="mt-5 space-y-1.5">
                  {p.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-[12px] sm:text-[13px] text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   PROVENANCE — vertical chain-of-custody story
   ────────────────────────────────────────────────────────────────── */
function Provenance() {
  const steps = [
    {
      icon: Mountain,
      label: "Sourcing",
      title: "From accredited refineries only",
      body: "We buy from MMTC, Augmont, and select LBMA-recognised refiners. No grey-market lots, no untraceable melts. Every intake has a sealed bar code.",
    },
    {
      icon: ScanLine,
      label: "Assay",
      title: "Triple weigh + XRF scan",
      body: "Every bar passes through an XRF spectrometer on receipt. Reading logged against the seal number; any variance flagged within minutes.",
    },
    {
      icon: Lock,
      label: "Vault",
      title: "Sealed in our certified vault",
      body: "Insured, biometric-locked, alarmed. Inventory reconciled at sunset, every working day. The vault book balances or no one goes home.",
    },
    {
      icon: Hammer,
      label: "Craft",
      title: "In-house karigars, on-site",
      body: "Bridal sets, polki, antique, casting work — all finished in our Karol Bagh atelier. We don't outsource. We don't sub-contract the soul.",
    },
    {
      icon: Truck,
      label: "Trade",
      title: "Insured dispatch to retailer",
      body: "Memo cut at the counter, lot sealed, insured till delivered. Retailers acknowledge on signed PDA. No grey hand-offs.",
    },
    {
      icon: Store,
      label: "Your counter",
      title: "Ready for your customer",
      body: "Hallmark intact, HUID readable, weight matched to the second decimal. Every piece you display is one we'd put on our own mother.",
    },
  ];
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      id="provenance"
      ref={ref}
      className="relative py-14 sm:py-20 lg:py-24"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/4 -left-32 h-[28rem] w-[28rem] rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 h-[28rem] w-[28rem] rounded-full bg-amber-200/30 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
            <Compass className="h-3 w-3" />
            Chain of custody
          </div>
          <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.12]">
            Every gram has{" "}
            <span className="gold-shimmer italic">a paper trail.</span>
          </h2>
          <p className="mt-3 text-[13px] sm:text-sm text-slate-600 max-w-xl leading-relaxed">
            From the refinery dock to your customer's wrist — six checkpoints,
            two ledgers, zero blind spots.
          </p>
        </motion.div>

        <div className="mt-8 sm:mt-12 lg:mt-14 relative">
          {/* Vertical thread (lg only) */}
          <div className="hidden lg:block absolute left-[50%] top-2 bottom-2 w-px bg-gradient-to-b from-amber-300 via-amber-500/40 to-amber-300/0 -translate-x-1/2" />

          <ol className="space-y-8 sm:space-y-10 lg:space-y-14">
            {steps.map((s, i) => (
              <ProvenanceRow
                key={s.label}
                step={s}
                index={i}
                inView={inView}
                isLast={i === steps.length - 1}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function ProvenanceRow({ step, index, inView, isLast }) {
  const isLeft = index % 2 === 0;
  return (
    <motion.li
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.08 * index }}
      className="relative grid lg:grid-cols-2 gap-5 lg:gap-12 items-center"
    >
      {/* Centre node (lg only) */}
      <div className="hidden lg:flex absolute left-1/2 top-6 -translate-x-1/2 z-10">
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/40 ring-4 ring-white">
          <span className="absolute inset-0 rounded-2xl bg-amber-400/40 blur pulse-ring" />
          <step.icon className="relative h-5 w-5" />
        </div>
      </div>

      {/* Card slot — left or right */}
      <div
        className={`${isLeft ? "lg:col-start-1 lg:pr-16 lg:text-right" : "lg:col-start-2 lg:pl-16 lg:text-left"}`}
      >
        {/* Mobile compact node */}
        <div className="flex lg:hidden items-center gap-3 mb-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/40">
            <step.icon className="h-4 w-4" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-700">
            Step {String(index + 1).padStart(2, "0")} · {step.label}
          </span>
        </div>

        <div className="rounded-2xl gold-edge glass-soft p-5 sm:p-6 hover:shadow-xl hover:shadow-amber-500/15 hover:-translate-y-0.5 transition-all">
          <div
            className={`hidden lg:flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-700 ${isLeft ? "lg:justify-end" : "lg:justify-start"}`}
          >
            Step {String(index + 1).padStart(2, "0")} · {step.label}
          </div>
          <h3 className="mt-2 marcellus text-xl sm:text-2xl text-slate-800 leading-tight">
            {step.title}
          </h3>
          <p className="mt-2 text-[13px] sm:text-sm text-slate-600 leading-relaxed">
            {step.body}
          </p>
        </div>
      </div>
    </motion.li>
  );
}

/* ──────────────────────────────────────────────────────────────────
   NUMBERS — bento grid with animated counters
   ────────────────────────────────────────────────────────────────── */
function NumbersBento() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="relative py-14 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
            <Award className="h-3 w-3" />
            By the numbers
          </div>
          <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.12]">
            A vault you can{" "}
            <span className="gold-shimmer italic">audit.</span>
          </h2>
        </motion.div>

        <div className="mt-8 sm:mt-10 lg:mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-fr gap-3 sm:gap-4 lg:gap-5">
          <BentoStat
            from={0}
            to={47}
            suffix=" yrs"
            label="In the bullion trade"
            sub="Since 1978 · 3 gen"
            icon={Calendar}
            inView={inView}
            tone="amber"
          />
          <BentoStat
            from={0}
            to={1200}
            suffix="+"
            label="Active retailers"
            sub="Pan-India · 18 states"
            icon={Store}
            inView={inView}
            tone="sky"
          />
          <BentoStat
            from={0}
            to={800}
            suffix="+"
            label="Live SKUs"
            sub="Restocked weekly"
            icon={Gem}
            inView={inView}
            tone="amber"
          />
          <BentoStat
            from={0}
            to={120}
            suffix=" Cr"
            prefix="₹"
            label="Annual turnover"
            sub="FY 2024-25"
            icon={Coins}
            inView={inView}
            tone="emerald"
          />
          <BentoStat
            from={0}
            to={99.9}
            suffix="%"
            label="On-time dispatch"
            sub="Insured · trackable"
            icon={Truck}
            inView={inView}
            tone="sky"
          />
          <BentoStat
            from={0}
            to={24}
            suffix=" hrs"
            label="KYC turnaround"
            sub="Doc to approval"
            icon={ShieldCheck}
            inView={inView}
            tone="amber"
          />
          <BentoStat
            from={0}
            to={3}
            label="Generations"
            sub="One family, one vault"
            icon={Crown}
            inView={inView}
            tone="amber"
          />
          <BentoStat
            from={0}
            to={0}
            customValue="0"
            label="Variance disputes"
            sub="In 47 yrs of trade"
            icon={BadgeCheck}
            inView={inView}
            tone="emerald"
          />
        </div>
      </div>
    </section>
  );
}

function BentoStat({
  from = 0,
  to = 0,
  prefix = "",
  suffix = "",
  customValue,
  label,
  sub,
  icon: Icon,
  inView,
  tone = "amber",
}) {
  const mv = useMotionValue(from);
  const [display, setDisplay] = useState(customValue ?? String(from));

  useEffect(() => {
    if (!inView) return;
    if (customValue != null) {
      setDisplay(customValue);
      return;
    }
    const controls = animate(mv, to, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        const decimals = Number.isInteger(to) ? 0 : 1;
        setDisplay(v.toFixed(decimals));
      },
    });
    return controls.stop;
  }, [inView, customValue, to, mv]);

  const toneStyle = {
    amber: "from-amber-100/70 via-amber-50/40 to-yellow-50/60 ring-amber-200/70",
    sky: "from-sky-100/70 via-sky-50/40 to-sky-50/60 ring-sky-200/70",
    emerald: "from-emerald-100/70 via-emerald-50/40 to-emerald-50/60 ring-emerald-200/70",
  }[tone];

  const iconBg = {
    amber: "from-amber-400 to-amber-600 shadow-amber-500/30",
    sky: "from-sky-400 to-sky-600 shadow-sky-500/30",
    emerald: "from-emerald-400 to-emerald-600 shadow-emerald-500/30",
  }[tone];

  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-br ${toneStyle} ring-1 p-3.5 sm:p-5 lg:p-6 overflow-hidden`}
    >
      <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-white/40 blur-2xl" />
      <div className="relative flex items-start justify-between gap-2 mb-2">
        <div className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-to-br ${iconBg} text-white shadow-md`}>
          <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </div>
        <span className="text-[8.5px] sm:text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 text-right max-w-[60%] leading-tight">
          {sub}
        </span>
      </div>
      <div className="relative">
        <div className="marcellus leading-none text-slate-800 text-[1.75rem] sm:text-4xl lg:text-5xl">
          {prefix}
          <span className="tabular-nums">{display}</span>
          <span className="text-amber-700">{suffix}</span>
        </div>
        <div className="mt-1.5 sm:mt-2 text-[11.5px] sm:text-[13px] font-medium text-slate-700 leading-snug">
          {label}
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   RETAILER PROMISE — what you get
   ────────────────────────────────────────────────────────────────── */
function RetailerPromise() {
  const promises = [
    {
      icon: Gem,
      title: "Exclusive SKUs",
      body: "800+ bridal, polki, antique designs not shown publicly.",
    },
    {
      icon: ShieldCheck,
      title: "Trade pricing",
      body: "Live rate-linked pricing, locked at memo cut.",
    },
    {
      icon: Hand,
      title: "WhatsApp desk",
      body: "Dedicated trade-line answered within business hours.",
    },
    {
      icon: Truck,
      title: "Insured dispatch",
      body: "Pan-India delivery via insured trade couriers.",
    },
    {
      icon: BadgeCheck,
      title: "Memo + exchange",
      body: "30-day memo terms and free metal-for-metal exchange.",
    },
    {
      icon: ScanLine,
      title: "BIS + HUID",
      body: "Every piece hallmarked, every HUID logged in your dashboard.",
    },
  ];

  return (
    <section className="relative py-14 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="relative rounded-3xl gold-edge glass-premium p-5 sm:p-8 lg:p-12 overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -left-12 h-64 w-64 rounded-full bg-amber-300/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-12 h-72 w-72 rounded-full bg-sky-300/30 blur-3xl" />

          <div className="relative grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12">
            {/* Left — narrative */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/70 ring-1 ring-white/80 px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
                <Crown className="h-3 w-3" />
                Made for retailers
              </div>
              <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.12]">
                Six promises we put{" "}
                <span className="gold-shimmer italic">on paper.</span>
              </h2>
              <p className="mt-3 sm:mt-4 text-[13px] sm:text-sm text-slate-600 leading-relaxed max-w-md">
                Signed at KYC, applied automatically from your first memo
                onward — no fine print, no quiet revisions.
              </p>

              <div className="mt-5 sm:mt-6 flex flex-wrap gap-2.5 sm:gap-3">
                <Link
                  to="/register"
                  className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-medium text-white"
                >
                  Start retailer KYC
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 rounded-xl bg-white ring-1 ring-slate-200 hover:ring-amber-300 px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-medium text-slate-700"
                >
                  Browse catalogue
                </Link>
              </div>
            </div>

            {/* Right — promise grid */}
            <div className="lg:col-span-7">
              <ul className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                {promises.map((p, i) => (
                  <motion.li
                    key={p.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.45, delay: i * 0.05 }}
                    className="rounded-2xl bg-white/80 ring-1 ring-white/80 p-3.5 sm:p-4 hover:ring-amber-300 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-200 text-amber-700 shrink-0">
                        <p.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="marcellus text-base sm:text-lg text-slate-800 leading-tight">
                          {p.title}
                        </h3>
                        <p className="mt-1 text-[12px] sm:text-[12.5px] text-slate-600 leading-relaxed">
                          {p.body}
                        </p>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   TRUST HALLMARKS — certification stamps
   ────────────────────────────────────────────────────────────────── */
function TrustHallmarks() {
  const stamps = [
    { label: "BIS Hallmark", sub: "Every gram", icon: BadgeCheck },
    { label: "HUID Logged", sub: "6-digit traceable", icon: ScanLine },
    { label: "IBJA Member", sub: "Trade body", icon: Award },
    { label: "Vault Insured", sub: "ICICI Lombard", icon: ShieldCheck },
    { label: "GST + Tax Compliant", sub: "Audited annually", icon: BadgeCheck },
    { label: "Karol Bagh Atelier", sub: "On-site karigars", icon: MapPin },
  ];
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="relative py-12 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="text-center mb-7 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700">
            <ShieldCheck className="h-3 w-3" />
            Hallmarks &amp; assurances
          </div>
          <h2 className="mt-3 marcellus text-[1.5rem] sm:text-3xl lg:text-4xl text-slate-800 leading-[1.18]">
            What you trade against, on every piece.
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {stamps.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group relative rounded-2xl bg-white/70 ring-1 ring-white/80 hover:ring-amber-300 p-4 sm:p-5 text-center transition-all hover:-translate-y-0.5"
            >
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30 group-hover:scale-110 transition-transform">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="mt-3 text-[12px] sm:text-[13px] font-semibold text-slate-800 leading-tight">
                {s.label}
              </div>
              <div className="mt-0.5 text-[10px] sm:text-[11px] text-slate-500">
                {s.sub}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   SHOWROOM CTA — visit / contact band
   ────────────────────────────────────────────────────────────────── */
function ShowroomCTA() {
  const { waLink, phoneDisplay } = useSiteSettings();
  return (
    <section className="relative pb-14 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="relative rounded-3xl gold-edge overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900/70 p-5 sm:p-9 lg:p-14">
          {/* Decorative orbs */}
          <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-amber-400/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-amber-300/25 blur-3xl" />

          <div className="relative grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
            {/* Left — text */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 ring-1 ring-amber-300/40 px-3 py-1 text-[11px] font-medium text-amber-100">
                <MapPin className="h-3 w-3" />
                Karol Bagh · New Delhi
              </div>
              <h2 className="mt-3 sm:mt-4 marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-white leading-[1.1]">
                Better in person.{" "}
                <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent italic">
                  Always was.
                </span>
              </h2>
              <p className="mt-3 sm:mt-4 text-[13px] sm:text-sm text-amber-100/90 max-w-lg leading-relaxed">
                The vault is open Monday to Saturday, 11 AM to 7:30 PM. Tea
                is offered. Memos are cut at the counter. Bring an empty
                ledger.
              </p>

              {/* Address + phone */}
              <div className="mt-5 sm:mt-6 grid sm:grid-cols-2 gap-3 sm:gap-4 max-w-lg">
                <div className="rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur p-3">
                  <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-200">
                    Showroom
                  </div>
                  <div className="mt-1 text-[12px] sm:text-[13px] text-white leading-snug">
                    32, Gali No. 4, Karol Bagh,
                    <br />
                    New Delhi · 110005
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur p-3">
                  <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-200">
                    Trade desk
                  </div>
                  <div className="mt-1 text-[12px] sm:text-[13px] text-white leading-snug">
                    {phoneDisplay}
                    <br />
                    trade@rpgold.in
                  </div>
                </div>
              </div>

              <div className="mt-6 sm:mt-7 flex flex-wrap gap-2.5 sm:gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/40 transition-all"
                >
                  Become a retailer
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all"
                >
                  WhatsApp trade desk
                </a>
              </div>
            </div>

            {/* Right — hours card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md ring-1 ring-white/20 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-200">
                    Vault hours
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 ring-1 ring-emerald-300/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 blink-dot" />
                    Open now
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5 text-[13px] text-white">
                  <li className="flex items-center justify-between">
                    <span className="text-amber-100/80">Mon — Fri</span>
                    <span className="marcellus">11:00 AM — 7:30 PM</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-amber-100/80">Saturday</span>
                    <span className="marcellus">11:00 AM — 6:00 PM</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-amber-100/80">Sunday</span>
                    <span className="text-amber-200/60">By appointment</span>
                  </li>
                </ul>

                <div className="mt-4 pt-4 border-t border-white/15">
                  <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-amber-200 mb-2">
                    Free tea included
                  </div>
                  <p className="text-[11.5px] text-amber-100/80 leading-relaxed">
                    We've served chai to every retailer since 1978. The
                    ledger remembers. Walk in any working day.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
