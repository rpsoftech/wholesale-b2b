import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { toast } from "sonner";
import {
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  Send,
  Sparkles,
  Crown,
  Clock,
  Train,
  ParkingCircle,
  CheckCircle2,
  ShieldCheck,
  Headphones,
  Building2,
  Calendar,
  AlertCircle,
  Tag,
  Coins,
  Gem,
  Store,
  Zap,
  Award,
  Quote,
  Hand,
  TrendingUp,
} from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";

export default function ContactPage() {
  return (
    <HomeLayout>
      <Hero />
      <ChannelBento />
      <NumberStrip />
      <EnquiryForm />
      <ShowroomShowcase />
      <FAQ />
      <CTABand />
    </HomeLayout>
  );
}

/* ──────────────────────────────────────────────────────────────────
   Live desk status hook
   ────────────────────────────────────────────────────────────────── */
function useDeskStatus() {
  const [status, setStatus] = useState({ open: false, label: "Closed" });
  useEffect(() => {
    function compute() {
      const now = new Date();
      const day = now.getDay();
      const t = now.getHours() * 60 + now.getMinutes();
      let open = false;
      let label = "By appointment";
      if (day >= 1 && day <= 5) {
        if (t >= 660 && t < 1170) { open = true; label = "Live now"; }
        else label = "Opens 11:00 AM";
      } else if (day === 6) {
        if (t >= 660 && t < 1080) { open = true; label = "Live now"; }
        else label = "Saturday · 11 – 18:00";
      } else label = "Sunday · appointment";
      setStatus({ open, label });
    }
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, []);
  return status;
}

/* ──────────────────────────────────────────────────────────────────
   HERO — magazine-style with floating cards composition
   ────────────────────────────────────────────────────────────────── */
function Hero() {
  const status = useDeskStatus();

  return (
    <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-20 lg:pb-24 overflow-hidden">
      {/* Layered background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-32 h-[40rem] w-[40rem] rounded-full bg-sky-300/35 blur-3xl float-orb-slow" />
        <div className="absolute top-1/4 -right-32 h-[34rem] w-[34rem] rounded-full bg-amber-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-yellow-100/30 blur-3xl" />
        {/* Dotted texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #92400e 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[11px] sm:text-[12px] text-slate-500 mb-5 sm:mb-6"
        >
          <Link to="/" className="hover:text-amber-700 transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <span className="text-slate-700 font-medium">Contact</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left — editorial text block */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            {/* Eyebrow */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-5">
              <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-amber-700 uppercase tracking-[0.2em]">
                <Headphones className="h-3 w-3" />
                Trade desk · Karol Bagh
              </div>
              <div
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-bold ring-1 ${
                  status.open
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    : "bg-slate-50 text-slate-600 ring-slate-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    status.open ? "bg-emerald-500 blink-dot" : "bg-slate-400"
                  }`}
                />
                {status.label}
              </div>
            </div>

            {/* Huge editorial headline */}
            <h1 className="marcellus text-[2.5rem] sm:text-6xl lg:text-7xl xl:text-[5.5rem] text-slate-800 leading-[0.95] tracking-tight">
              The desk is{" "}
              <span className="gold-shimmer italic">open.</span>
              <br />
              <span className="text-slate-700/90">Walk in.</span>{" "}
              <span className="text-slate-700/90">Phone.</span>{" "}
              <span className="text-slate-700/90">Tap.</span>
            </h1>

            <p className="mt-5 sm:mt-7 text-[14px] sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-2xl">
              No IVR, no ticket numbers, no auto-replies. Whichever channel
              you pick, you reach the same trade desk officer who'll cut your
              memo and call the karigar. We've answered this way since 1978.
            </p>

            {/* Trade line as design element */}
            <div className="mt-7 sm:mt-9 inline-flex flex-col gap-1.5 rounded-2xl gold-edge glass-premium px-5 py-3.5 sm:px-6 sm:py-4">
              <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.24em] text-amber-700">
                Trade line · 24×7 callback
              </div>
              <a
                href="tel:+911145678900"
                className="marcellus text-2xl sm:text-3xl lg:text-4xl text-slate-800 hover:text-amber-700 transition-colors leading-none tracking-tight"
              >
                +91 11 4567 8900
              </a>
              <div className="text-[10px] sm:text-[11px] text-slate-500">
                trade@rpgold.in · WhatsApp 9999 9999 99
              </div>
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap gap-2.5 sm:gap-3">
              <a
                href="https://wa.me/919999999999?text=Hi%20RP%20Gold%2C%20I'd%20like%20to%20enquire%20about%20trade%20pricing."
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-5 py-3 text-[13px] sm:text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp the desk
                <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <Link
                to="/register"
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[13px] sm:text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
              >
                Start retailer KYC
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* Right — floating cards composition */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <FloatingCardsStack status={status} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function FloatingCardsStack({ status }) {
  return (
    <div className="relative w-full aspect-[5/4] sm:aspect-[4/3] lg:aspect-square max-w-[520px] mx-auto">
      {/* Card 1 — Big behind-card: TODAY'S DESK */}
      <motion.div
        initial={{ opacity: 0, x: -16, y: 16 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="absolute inset-x-0 top-0 lg:top-2 rounded-3xl gold-edge glass-premium p-5 sm:p-6 shadow-2xl shadow-amber-500/15 rotate-[-2deg] -translate-x-2 sm:-translate-x-4"
        style={{ aspectRatio: "5/3" }}
      >
        <div className="flex items-center justify-between gap-3 h-full">
          <div className="leading-tight">
            <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">
              Today's desk
            </div>
            <div className="marcellus text-base sm:text-lg lg:text-xl text-slate-800 mt-1">
              {status.open ? "Live now" : "By appointment"}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <div className="rounded-md bg-white/70 ring-1 ring-white/80 px-1.5 py-1">
                <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-slate-500">Mon-Fri</div>
                <div className="text-[10px] font-semibold text-slate-800">11 — 19:30</div>
              </div>
              <div className="rounded-md bg-white/70 ring-1 ring-white/80 px-1.5 py-1">
                <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-slate-500">Saturday</div>
                <div className="text-[10px] font-semibold text-slate-800">11 — 18:00</div>
              </div>
            </div>
          </div>
          <div className="relative shrink-0">
            <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-xl shadow-amber-500/40">
              <span className="absolute inset-0 rounded-2xl bg-amber-400/40 blur pulse-ring" />
              <Clock className="relative h-6 w-6 sm:h-7 sm:w-7" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Card 2 — Middle floating: AVG RESPONSE */}
      <motion.div
        initial={{ opacity: 0, x: 20, y: -8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="absolute right-0 sm:-right-2 top-[36%] sm:top-[38%] rounded-2xl gold-edge glass-premium p-3.5 sm:p-4 shadow-xl shadow-emerald-500/20 rotate-[3deg] w-[60%] sm:w-[58%]"
      >
        <div className="flex items-center gap-2.5">
          <div className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/30 shrink-0">
            <Zap className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              WhatsApp · avg
            </div>
            <div className="marcellus text-base sm:text-lg text-slate-800 leading-tight">
              4.2 min
            </div>
          </div>
        </div>
        <div className="mt-2 text-[10px] sm:text-[10.5px] text-slate-500 leading-tight">
          Median reply during desk hours
        </div>
      </motion.div>

      {/* Card 3 — Front center: LIVE RATE */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.55 }}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 sm:left-4 sm:translate-x-0 rounded-2xl gold-edge bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-50 p-4 sm:p-5 shadow-2xl shadow-amber-500/20 w-[90%] sm:w-[68%] rotate-[-1deg] ring-1 ring-amber-200/60"
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-[0.2em] text-amber-700">
            Today's rate · 22K
          </div>
          <div className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-emerald-600">
            <TrendingUp className="h-2.5 w-2.5" />
            +0.28%
          </div>
        </div>
        <div className="marcellus text-2xl sm:text-3xl lg:text-4xl text-slate-800 leading-none tracking-tight">
          ₹ 70,070
        </div>
        <div className="mt-1 text-[10px] sm:text-[10.5px] text-slate-600">
          per 10 g · IBJA reference
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-amber-700">
          <Coins className="h-3 w-3" />
          Locked at memo cut
        </div>
      </motion.div>

      {/* Floating sparkles */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute top-[18%] right-[8%] hidden sm:block"
      >
        <Sparkles className="h-4 w-4 text-amber-400/80" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.95 }}
        className="absolute bottom-[6%] right-[8%] hidden sm:block"
      >
        <Sparkles className="h-3 w-3 text-emerald-400/70" />
      </motion.div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   CHANNEL BENTO — asymmetric, WhatsApp dominant
   ────────────────────────────────────────────────────────────────── */
function ChannelBento() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="relative pb-14 sm:pb-16 lg:pb-20">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="max-w-3xl mb-6 sm:mb-8 lg:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-3">
            <Sparkles className="h-3 w-3" />
            Pick a channel
          </div>
          <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.1]">
            Four doors.{" "}
            <span className="gold-shimmer italic">One desk.</span>
          </h2>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-12 auto-rows-[minmax(160px,auto)] gap-3 sm:gap-4 lg:gap-5">
          {/* WhatsApp — LARGE primary */}
          <motion.a
            href="https://wa.me/919999999999?text=Hi%20RP%20Gold%2C%20I'd%20like%20to%20enquire."
            target="_blank"
            rel="noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="group relative col-span-12 lg:col-span-7 row-span-2 rounded-3xl overflow-hidden p-6 sm:p-8 lg:p-10 gold-edge glass-premium bg-gradient-to-br from-emerald-50/80 via-white/60 to-amber-50/60 shadow-xl shadow-amber-500/15 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/25 transition-all"
          >
            {/* Background accents */}
            <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-emerald-300/25 blur-3xl group-hover:bg-emerald-300/35 transition-colors" />
            <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-amber-300/20 blur-3xl" />

            <div className="relative h-full flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/40 group-hover:scale-110 group-hover:rotate-3 transition-all">
                  <MessageCircle className="h-7 w-7 sm:h-8 sm:w-8" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 ring-1 ring-emerald-300 px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-800">
                  <Zap className="h-3 w-3" />
                  Fastest reply
                </span>
              </div>

              <div className="mt-5 sm:mt-7">
                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700">
                  Channel 01
                </div>
                <h3 className="mt-1 marcellus text-3xl sm:text-4xl lg:text-5xl text-slate-800 leading-tight">
                  WhatsApp{" "}
                  <span className="gold-shimmer italic">trade desk</span>
                </h3>
                <p className="mt-3 text-[13px] sm:text-sm text-slate-600 leading-relaxed max-w-md">
                  Tap, type, ship. The desk officer answers in median 4.2
                  min during business hours — logs your enquiry against
                  your account.
                </p>
              </div>

              <div className="mt-auto pt-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-amber-700">
                    Tap to chat
                  </div>
                  <div className="marcellus text-xl sm:text-2xl text-slate-800 mt-0.5 tracking-tight">
                    +91 99999 99999
                  </div>
                </div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/40 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
            </div>
          </motion.a>

          {/* Phone */}
          <ChannelTile
            inView={inView}
            delay={0.1}
            className="col-span-6 lg:col-span-5 row-span-1"
            icon={Phone}
            tone="amber"
            channel="Channel 02"
            title="Phone"
            sub="Karta or duty officer"
            action="+91 11 4567 8900"
            href="tel:+911145678900"
            badge="Live · biz hours"
          />

          {/* Email */}
          <ChannelTile
            inView={inView}
            delay={0.18}
            className="col-span-6 lg:col-span-5 row-span-1"
            icon={Mail}
            tone="sky"
            channel="Channel 03"
            title="Email"
            sub="Memos · docs · KYC"
            action="trade@rpgold.in"
            href="mailto:trade@rpgold.in"
            badge="Same day"
          />
        </div>

        {/* Walk-in — full width card below */}
        <motion.a
          href="#showroom"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="group relative mt-3 sm:mt-4 lg:mt-5 rounded-3xl overflow-hidden p-5 sm:p-7 lg:p-8 gold-edge glass-premium bg-gradient-to-br from-amber-100/70 via-yellow-50/60 to-amber-50/70 shadow-xl shadow-amber-500/15 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/25 transition-all block"
        >
          <div className="absolute -top-16 -right-12 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl group-hover:bg-amber-300/45 transition-colors" />
          <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-yellow-200/30 blur-3xl" />

          <div className="relative grid sm:grid-cols-12 gap-4 sm:gap-6 items-center">
            <div className="sm:col-span-2 lg:col-span-2 flex sm:justify-center">
              <div className="inline-flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/40 group-hover:scale-110 transition-transform">
                <Building2 className="h-7 w-7 sm:h-8 sm:w-8" />
              </div>
            </div>
            <div className="sm:col-span-7 lg:col-span-7">
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700">
                Channel 04 · In person
              </div>
              <h3 className="mt-1 marcellus text-2xl sm:text-3xl lg:text-4xl text-slate-800 leading-tight">
                Visit the{" "}
                <span className="gold-shimmer italic">vault.</span>
              </h3>
              <p className="mt-1.5 text-[12.5px] sm:text-[13.5px] text-slate-600 max-w-xl leading-relaxed">
                32, Gali No. 4, Karol Bagh, New Delhi. Free retailer
                parking, 4-min walk from Karol Bagh Metro. Tea is on the
                house since 1978.
              </p>
            </div>
            <div className="sm:col-span-3 lg:col-span-3 flex sm:justify-end">
              <span className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold text-white shadow-lg shadow-amber-500/40 group-hover:translate-x-1 transition-transform">
                Get directions
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </motion.a>
      </div>
    </section>
  );
}

function ChannelTile({ inView, delay, className, icon: Icon, tone, channel, title, sub, action, href, badge }) {
  const toneStyle = {
    amber: "from-amber-50 via-yellow-50 to-amber-50 ring-amber-200/60 hover:ring-amber-400",
    sky: "from-sky-50 via-blue-50 to-sky-50 ring-sky-200/60 hover:ring-sky-400",
  }[tone];

  const iconGradient = {
    amber: "from-amber-400 to-amber-600 shadow-amber-500/30",
    sky: "from-sky-400 to-sky-600 shadow-sky-500/30",
  }[tone];

  const isExternal = href.startsWith("http");

  return (
    <motion.a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noreferrer" : undefined}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay }}
      className={`group relative rounded-3xl bg-gradient-to-br ${toneStyle} ring-1 p-4 sm:p-5 lg:p-6 overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all ${className}`}
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/40 blur-2xl" />

      <div className="relative h-full flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className={`inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-gradient-to-br ${iconGradient} text-white shadow-md group-hover:scale-110 group-hover:rotate-3 transition-all`}>
            <Icon className="h-5 w-5" />
          </div>
          {badge && (
            <span className="inline-flex items-center rounded-md bg-white/80 ring-1 ring-slate-200 px-1.5 py-0.5 text-[9px] sm:text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-600">
              {badge}
            </span>
          )}
        </div>

        <div className="mt-3 sm:mt-4">
          <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-amber-700">
            {channel}
          </div>
          <h3 className="marcellus text-xl sm:text-2xl lg:text-[1.625rem] text-slate-800 leading-tight mt-0.5">
            {title}
          </h3>
          <div className="mt-0.5 text-[11.5px] sm:text-[12px] text-slate-500">
            {sub}
          </div>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <span className="text-[12.5px] sm:text-[13px] font-semibold text-slate-700 truncate">
            {action}
          </span>
          <span className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white ring-1 ring-slate-200 group-hover:ring-amber-400 group-hover:bg-amber-50 transition-all">
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-700" />
          </span>
        </div>
      </div>
    </motion.a>
  );
}

/* ──────────────────────────────────────────────────────────────────
   NUMBER STRIP — inline trust band
   ────────────────────────────────────────────────────────────────── */
function NumberStrip() {
  const stats = [
    { value: "47", suffix: " yrs", label: "Trade history", icon: Award },
    { value: "1,200", suffix: "+", label: "Active retailers", icon: Store },
    { value: "4.2", suffix: " min", label: "WhatsApp reply", icon: Zap },
    { value: "99.9", suffix: "%", label: "On-time dispatch", icon: ShieldCheck },
  ];
  return (
    <section className="relative pb-12 sm:pb-16">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="rounded-3xl bg-gradient-to-br from-amber-50/80 via-yellow-50/60 to-amber-50/80 ring-1 ring-amber-200/50 backdrop-blur p-4 sm:p-6 lg:p-8">
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-amber-200/40">
            {stats.map((s, i) => (
              <motion.li
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className={`${i > 1 ? "pt-4 sm:pt-0" : ""} sm:px-3 lg:px-6`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <s.icon className="h-3.5 w-3.5 text-amber-600" />
                  <div className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.18em] text-amber-700">
                    {s.label}
                  </div>
                </div>
                <div className="marcellus text-3xl sm:text-4xl lg:text-5xl text-slate-800 leading-none tracking-tight">
                  {s.value}
                  <span className="text-amber-700">{s.suffix}</span>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   ENQUIRY FORM — premium with side "What happens next"
   ────────────────────────────────────────────────────────────────── */
const ENQUIRY_TOPICS = [
  { id: "retailer", label: "Become a retailer", icon: Crown },
  { id: "bulk", label: "Bulk / lot purchase", icon: Coins },
  { id: "specific", label: "Specific design", icon: Gem },
  { id: "press", label: "Press / partnerships", icon: Sparkles },
];

function EnquiryForm() {
  const [topic, setTopic] = useState("retailer");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    business: "",
    contact: "",
    phone: "",
    gstin: "",
    message: "",
  });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.business.trim() || !form.phone.trim()) {
      toast.error("Please share business name and phone number");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      toast.success("Memo received. Our trade desk will call within 24 hrs.");
      setForm({ business: "", contact: "", phone: "", gstin: "", message: "" });
      setSubmitting(false);
    }, 900);
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <section className="relative py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[24rem] w-[60rem] rounded-full bg-amber-100/30 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-3">
            <Send className="h-3 w-3" />
            Send a memo
          </div>
          <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.1]">
            Write to the desk.{" "}
            <span className="gold-shimmer italic">We write back.</span>
          </h2>
          <p className="mt-3 sm:mt-4 text-[13px] sm:text-sm text-slate-600 leading-relaxed max-w-xl mx-auto">
            Share a few details. The trade desk officer calls back within
            one business day — same name, every time.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* FORM — main column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-8"
          >
            <form
              onSubmit={onSubmit}
              className="relative rounded-3xl gold-edge glass-premium p-5 sm:p-7 lg:p-9 overflow-hidden"
            >
              <div className="pointer-events-none absolute -top-24 -right-12 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-sky-300/25 blur-3xl" />

              <div className="relative">
                {/* Topic selector */}
                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-amber-700 mb-2.5">
                  Subject
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2 mb-6 sm:mb-7">
                  {ENQUIRY_TOPICS.map((t) => {
                    const active = topic === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTopic(t.id)}
                        className={`relative flex items-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-3 py-2 sm:py-2.5 text-[11px] sm:text-[12px] font-semibold transition-all ${
                          active
                            ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30 ring-1 ring-amber-300"
                            : "bg-white/80 ring-1 ring-slate-200 text-slate-700 hover:ring-amber-300 hover:bg-white"
                        }`}
                      >
                        <t.icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-white" : "text-amber-600"}`} />
                        <span className="truncate text-left">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                  <Field
                    label="Business name *"
                    placeholder="e.g. Lakshmi Jewellers"
                    value={form.business}
                    onChange={set("business")}
                  />
                  <Field
                    label="Contact person"
                    placeholder="e.g. Mr. Sharma"
                    value={form.contact}
                    onChange={set("contact")}
                  />
                  <Field
                    label="Phone *"
                    type="tel"
                    placeholder="+91"
                    value={form.phone}
                    onChange={set("phone")}
                  />
                  <Field
                    label="GSTIN (optional)"
                    placeholder="29ABCDE1234F1Z5"
                    value={form.gstin}
                    onChange={set("gstin")}
                    uppercase
                  />
                </div>

                <div className="mt-3 sm:mt-4">
                  <label className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-slate-600 mb-1.5">
                    Tell us more
                  </label>
                  <textarea
                    value={form.message}
                    onChange={set("message")}
                    rows={4}
                    placeholder="Share quantity, purity, design reference — anything that helps the desk respond accurately."
                    className="w-full rounded-xl bg-white/80 ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-400 focus:bg-white px-3.5 py-3 text-[14px] sm:text-[13.5px] text-slate-800 placeholder:text-slate-400 outline-none transition-all resize-none"
                  />
                </div>

                <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="text-[11px] sm:text-[11.5px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    Encrypted in transit. Used only for trade onboarding.
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-6 py-3 text-[13px] sm:text-sm font-bold text-white disabled:opacity-60 disabled:cursor-not-allowed shrink-0 transition-all hover:-translate-y-0.5"
                  >
                    {submitting ? "Sending…" : "Send to trade desk"}
                    {!submitting && <Send className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>

          {/* "WHAT HAPPENS NEXT" side card */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-4"
          >
            <div className="relative rounded-3xl gold-edge glass-premium bg-gradient-to-br from-amber-100/70 via-yellow-50/60 to-amber-50/70 p-5 sm:p-6 lg:p-7 overflow-hidden">
              <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-amber-300/35 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-yellow-200/30 blur-3xl" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/80 ring-1 ring-amber-200 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                  <Quote className="h-3 w-3" />
                  What happens next
                </div>
                <h3 className="mt-4 marcellus text-2xl sm:text-3xl text-slate-800 leading-tight">
                  Three signed steps,{" "}
                  <span className="gold-shimmer italic">on the record.</span>
                </h3>

                <ol className="mt-5 space-y-3">
                  <NextStep
                    n="01"
                    title="Form lands with the duty officer"
                    sub="Within 5 min · acknowledged on WhatsApp"
                  />
                  <NextStep
                    n="02"
                    title="Trade desk calls you"
                    sub="By next business day · same name, every time"
                  />
                  <NextStep
                    n="03"
                    title="KYC pack shared"
                    sub="If applicable · approval in 24 hrs"
                  />
                </ol>

                <div className="mt-5 pt-5 border-t border-amber-200/60">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 mb-1.5">
                    Need it faster?
                  </div>
                  <a
                    href="https://wa.me/919999999999"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
                  >
                    Tap on WhatsApp for instant reply
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}

function Field({ label, value, onChange, type = "text", placeholder, uppercase }) {
  return (
    <label className="block">
      <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-slate-600 mb-1.5">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="off"
        className={`w-full rounded-xl bg-white/80 ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-400 focus:bg-white px-3.5 py-2.5 text-[14px] sm:text-[13.5px] text-slate-800 placeholder:text-slate-400 outline-none transition-all ${uppercase ? "uppercase tracking-wider" : ""}`}
      />
    </label>
  );
}

function NextStep({ n, title, sub }) {
  return (
    <li className="flex items-start gap-3">
      <div className="marcellus inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white text-sm font-bold shrink-0 shadow-md shadow-amber-500/30">
        {n}
      </div>
      <div className="min-w-0">
        <div className="text-[13px] sm:text-[13.5px] font-semibold text-slate-800 leading-snug">
          {title}
        </div>
        <div className="text-[11px] sm:text-[11.5px] text-slate-600 mt-0.5">
          {sub}
        </div>
      </div>
    </li>
  );
}

/* ──────────────────────────────────────────────────────────────────
   SHOWROOM SHOWCASE — large visual card with overlay info
   ────────────────────────────────────────────────────────────────── */
function ShowroomShowcase() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <section id="showroom" ref={ref} className="relative pb-14 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="max-w-3xl mb-6 sm:mb-8 lg:mb-10"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-3">
            <MapPin className="h-3 w-3" />
            Visit the vault
          </div>
          <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.1]">
            Better in person.{" "}
            <span className="gold-shimmer italic">Always was.</span>
          </h2>
        </motion.div>

        {/* Big visual card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative rounded-3xl gold-edge overflow-hidden bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-50 min-h-[420px] sm:min-h-[460px] lg:min-h-[520px]"
        >
          {/* Stylized map background */}
          <div className="absolute inset-0 opacity-50">
            <svg
              className="w-full h-full"
              viewBox="0 0 800 480"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <pattern id="gridc" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#d97706" strokeOpacity="0.18" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="800" height="480" fill="url(#gridc)" />
              {/* Main avenues */}
              <path d="M0 240 L800 240" stroke="#fbbf24" strokeOpacity="0.55" strokeWidth="4" />
              <path d="M400 0 L400 480" stroke="#fbbf24" strokeOpacity="0.55" strokeWidth="4" />
              {/* Side streets */}
              <path d="M150 0 L150 480" stroke="#fbbf24" strokeOpacity="0.32" strokeWidth="2.5" />
              <path d="M650 0 L650 480" stroke="#fbbf24" strokeOpacity="0.32" strokeWidth="2.5" />
              <path d="M0 100 L800 100" stroke="#fbbf24" strokeOpacity="0.32" strokeWidth="2.5" />
              <path d="M0 380 L800 380" stroke="#fbbf24" strokeOpacity="0.32" strokeWidth="2.5" />
              {/* Diagonals */}
              <path d="M0 0 L800 480" stroke="#d97706" strokeOpacity="0.12" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Floating dots */}
          <div className="absolute top-12 left-16 hidden sm:block">
            <div className="h-2 w-2 rounded-full bg-amber-500 ring-4 ring-white shadow-md" />
          </div>
          <div className="absolute bottom-20 right-24 hidden sm:block">
            <div className="h-2 w-2 rounded-full bg-amber-500 ring-4 ring-white shadow-md" />
          </div>
          <div className="absolute top-24 right-20 hidden sm:block">
            <div className="h-1.5 w-1.5 rounded-full bg-amber-400 ring-3 ring-white shadow" />
          </div>

          {/* Big central pin */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="relative flex flex-col items-center">
              <div className="relative">
                <span className="absolute inset-0 rounded-full bg-amber-500/40 blur-xl scale-[1.8] pulse-ring" />
                <span className="absolute inset-0 rounded-full bg-amber-400/30 blur-md scale-[1.4] pulse-ring" />
                <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-white shadow-2xl shadow-amber-600/50 ring-[6px] ring-white">
                  <Crown className="h-7 w-7 sm:h-9 sm:w-9 drop-shadow" />
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-white/95 backdrop-blur ring-1 ring-amber-200 px-4 py-2 shadow-xl shadow-amber-500/20">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100">
                  <Building2 className="h-3.5 w-3.5 text-amber-700" />
                </div>
                <div className="leading-tight text-left">
                  <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-amber-700">
                    RP Gold Atelier
                  </div>
                  <div className="text-[12px] sm:text-[12.5px] font-bold text-slate-800">
                    Karol Bagh, New Delhi
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top-left info chip */}
          <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10 max-w-[260px]">
            <div className="rounded-2xl bg-white/95 backdrop-blur ring-1 ring-amber-200 p-3 sm:p-3.5 shadow-md">
              <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-amber-700">
                Showroom &amp; atelier
              </div>
              <div className="mt-1 marcellus text-base sm:text-lg text-slate-800 leading-tight">
                32, Gali No. 4
              </div>
              <div className="text-[11px] sm:text-[12px] text-slate-600 mt-0.5">
                Karol Bagh · New Delhi 110005
              </div>
            </div>
          </div>

          {/* Top-right hours chip */}
          <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-10">
            <div className="rounded-2xl bg-white/95 backdrop-blur ring-1 ring-amber-200 p-3 sm:p-3.5 shadow-md text-right">
              <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-amber-700">
                Hours
              </div>
              <div className="mt-1 marcellus text-sm sm:text-base text-slate-800 leading-tight">
                Mon — Sat
              </div>
              <div className="text-[11px] sm:text-[12px] text-slate-600 mt-0.5">
                11 AM – 7:30 PM
              </div>
            </div>
          </div>

          {/* Bottom info strip */}
          <div className="absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-5 z-10">
            <div className="rounded-2xl gold-edge glass-premium bg-white/85 backdrop-blur-xl p-3.5 sm:p-5 shadow-2xl shadow-amber-500/15">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <ShowroomFact icon={Train} label="Metro" value="Karol Bagh · 4 min walk" />
                <div className="hidden sm:block h-10 w-px bg-amber-200/70" />
                <ShowroomFact icon={ParkingCircle} label="Parking" value="Free retailer parking" />
                <div className="hidden sm:block h-10 w-px bg-amber-200/70" />
                <ShowroomFact icon={Hand} label="Walk-in" value="Tea on the house" />

                <div className="sm:ml-auto flex flex-col sm:flex-row gap-2 sm:gap-2.5">
                  <a
                    href="https://maps.google.com/?q=Karol+Bagh+New+Delhi"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] sm:text-[12.5px] font-bold text-white shadow-md shadow-amber-500/30 transition-all"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Open in Maps
                  </a>
                  <a
                    href="https://wa.me/919999999999?text=Hi%20RP%20Gold%2C%20I'd%20like%20to%20schedule%20a%20visit."
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white px-3.5 py-2 text-[12px] sm:text-[12.5px] font-bold shadow-md shadow-emerald-500/30 transition-all"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Schedule
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ShowroomFact({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 ring-1 ring-amber-200 text-amber-700 shrink-0">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 leading-tight">
        <div className="text-[8.5px] sm:text-[9px] font-bold uppercase tracking-[0.18em] text-amber-700">
          {label}
        </div>
        <div className="text-[11px] sm:text-[12px] font-semibold text-slate-800 truncate">
          {value}
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   FAQ — premium accordion
   ────────────────────────────────────────────────────────────────── */
const FAQS = [
  {
    q: "Do I need to register before getting trade prices?",
    a: "Yes. Trade rates are shared only with KYC-verified retailers. KYC turnaround is typically under 24 hours from document upload. Browse the public catalogue meanwhile — every SKU there is open-priced for context.",
    tag: "KYC",
  },
  {
    q: "Can I buy a single piece or only lots?",
    a: "Both. Approved retailers can purchase single SKUs from the live catalogue, raise made-to-order memos for custom designs, or buy lots (typically 50g+). Pricing tiers are linked to your account, not to order size.",
    tag: "Trade",
  },
  {
    q: "How is the gold rate locked?",
    a: "At memo cut. The desk officer reads out the live IBJA rate at the time of confirmation, you acknowledge, and the rate is locked till dispatch (usually within 48 hours). No surprises at delivery.",
    tag: "Pricing",
  },
  {
    q: "Do you offer exchange or buy-back?",
    a: "Yes. Retailers can return old stock metal-for-metal (after assay) at the prevailing rate, or exchange for newer SKUs against a small wastage charge. Full terms are signed into your KYC pack.",
    tag: "Trade",
  },
  {
    q: "Where do you ship?",
    a: "Pan-India. Lots above ₹2 lakhs ship insured via dedicated trade couriers (Brinks / SecureLogistics). Smaller orders go via Sequel/Bluedart insured. ETA: T+1 metros, T+3 elsewhere.",
    tag: "Logistics",
  },
  {
    q: "Can I visit the workshop?",
    a: "Approved retailers absolutely. Walk-in any working day, or schedule via the trade desk for a guided tour of the casting floor and karigar bench. Tea is on the house — has been since 1978.",
    tag: "Visit",
  },
];

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section className="relative pb-14 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-4 lg:sticky lg:top-28 self-start"
          >
            <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-3">
              <AlertCircle className="h-3 w-3" />
              FAQ
            </div>
            <h2 className="marcellus text-[1.75rem] sm:text-4xl lg:text-5xl text-slate-800 leading-[1.1]">
              Asked &amp;{" "}
              <span className="gold-shimmer italic">answered.</span>
            </h2>
            <p className="mt-3 text-[13px] sm:text-sm text-slate-600 leading-relaxed">
              Common questions from new retailers. Don't see yours? Trade
              desk replies on WhatsApp in median 4 minutes.
            </p>

            <a
              href="https://wa.me/919999999999"
              target="_blank"
              rel="noreferrer"
              className="hidden lg:inline-flex mt-6 items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-emerald-500/25 transition-all hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4" />
              Ask on WhatsApp
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </motion.div>

          <div className="lg:col-span-8">
            <ul className="space-y-2.5 sm:space-y-3">
              {FAQS.map((f, i) => {
                const isOpen = open === i;
                return (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.4, delay: i * 0.04 }}
                    className={`rounded-2xl ring-1 overflow-hidden transition-all ${
                      isOpen
                        ? "bg-white/95 ring-amber-300 shadow-lg shadow-amber-500/10"
                        : "bg-white/70 ring-white/80 hover:ring-amber-200 hover:bg-white/85"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-5 lg:px-6 py-4 sm:py-5 text-left"
                    >
                      <span className="inline-flex shrink-0 items-center rounded-md bg-amber-100 ring-1 ring-amber-200 px-1.5 py-0.5 text-[9px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
                        {f.tag}
                      </span>
                      <span className="marcellus flex-1 text-[15px] sm:text-base lg:text-lg text-slate-800 leading-snug">
                        {f.q}
                      </span>
                      <span
                        className={`shrink-0 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-all ${
                          isOpen
                            ? "bg-amber-500 text-white rotate-180 shadow-md shadow-amber-500/30"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <ChevronDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6 pt-0 text-[12.5px] sm:text-[13px] text-slate-600 leading-relaxed pl-[60px] sm:pl-[70px] lg:pl-[78px]">
                            {f.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   CTA BAND — premium dark band with 3-step indicator
   ────────────────────────────────────────────────────────────────── */
function CTABand() {
  return (
    <section className="relative pb-14 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="relative rounded-3xl gold-edge overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900/70 p-6 sm:p-9 lg:p-14">
          <div className="pointer-events-none absolute -top-20 -right-12 h-72 w-72 rounded-full bg-amber-400/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-12 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 ring-1 ring-amber-300/40 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200 mb-4">
                <Crown className="h-3 w-3" />
                Three steps to trade-priced gold
              </div>
              <h2 className="marcellus text-[1.875rem] sm:text-4xl lg:text-5xl xl:text-6xl text-white leading-[1.05]">
                Apply today.{" "}
                <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-transparent italic">
                  Trade tomorrow.
                </span>
              </h2>
              <p className="mt-4 text-[13px] sm:text-sm lg:text-base text-amber-100/85 max-w-xl leading-relaxed">
                KYC verified in under 24 hours. First memo cut the same
                day. No application fee, no onboarding charges. Welcome
                tea included.
              </p>

              <div className="mt-6 sm:mt-7 flex flex-wrap gap-2.5 sm:gap-3">
                <Link
                  to="/register"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 px-5 sm:px-6 py-3 text-[13px] sm:text-sm font-bold text-slate-900 shadow-lg shadow-amber-500/40 transition-all hover:-translate-y-0.5"
                >
                  Start retailer KYC
                  <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 ring-1 ring-white/25 hover:bg-white/20 backdrop-blur px-5 sm:px-6 py-3 text-[13px] sm:text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
                >
                  Browse public catalogue
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ol className="space-y-2.5 sm:space-y-3">
                <Step n="1" title="Submit KYC docs" sub="Online · 5 min" />
                <Step n="2" title="Desk verifies" sub="Same-day callback" />
                <Step n="3" title="Trade unlocked" sub="Memos · pricing · 800+ SKUs" />
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({ n, title, sub }) {
  return (
    <li className="group flex items-center gap-3 rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur px-3.5 py-3 hover:bg-white/15 hover:ring-amber-300/40 transition-all">
      <div className="marcellus inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-900 text-base sm:text-lg font-bold shrink-0 shadow-md shadow-amber-500/30 group-hover:scale-110 transition-transform">
        {n}
      </div>
      <div className="min-w-0">
        <div className="text-[13px] sm:text-[14px] font-bold text-white leading-tight">
          {title}
        </div>
        <div className="text-[11px] sm:text-[11.5px] text-amber-100/80 leading-tight mt-0.5">
          {sub}
        </div>
      </div>
      <ChevronRight className="ml-auto h-4 w-4 text-amber-300/40 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all" />
    </li>
  );
}
