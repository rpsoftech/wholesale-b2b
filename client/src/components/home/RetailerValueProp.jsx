import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Crown,
  MessageCircle,
  IndianRupee,
  Zap,
  ArrowRight,
  CheckCircle2,
  FileText,
  Upload,
  ShieldCheck,
  KeyRound,
  Clock,
  Check,
  Sparkles,
  Building2,
  Bell,
  Gem,
  Image as ImageIcon,
} from "lucide-react";
import SectionReveal, { Stagger, StaggerItem } from "./effects/SectionReveal";

const BENEFITS = [
  {
    icon: Crown,
    title: "Exclusive Collections",
    description:
      "Unlock our private archive — Polki, Antique, Bridal and Wedding lines reserved for verified retailers.",
    accent: "from-amber-200 to-amber-300",
  },
  {
    icon: IndianRupee,
    title: "Trade Pricing",
    description:
      "Wholesale rates updated daily, transparent making charges and live bullion prices on every quote.",
    accent: "from-yellow-200 to-amber-300",
  },
  {
    icon: MessageCircle,
    title: "Priority WhatsApp Desk",
    description:
      "Direct line to our sales team. Every enquiry carries your business context so nothing gets lost.",
    accent: "from-amber-200 to-orange-300",
  },
  {
    icon: Zap,
    title: "Fast KYC, Faster Quotes",
    description:
      "KYC reviewed within 24 working hours. Once approved, request quotations in under a minute.",
    accent: "from-yellow-200 to-amber-400",
  },
];

const STEPS = [
  {
    n: "01",
    icon: FileText,
    title: "Submit Business Details",
    description: "Shop name, GSTIN, PAN and contact information.",
    time: "~5 min",
    preview: "form",
  },
  {
    n: "02",
    icon: Upload,
    title: "Upload KYC Documents",
    description: "GST certificate, business proof and shop photo.",
    time: "~3 min",
    preview: "docs",
  },
  {
    n: "03",
    icon: ShieldCheck,
    title: "Admin Approval",
    description: "Our team verifies and notifies you via email.",
    time: "≤ 24 hrs",
    preview: "review",
  },
  {
    n: "04",
    icon: KeyRound,
    title: "Unlock Everything",
    description: "Full catalogue access + direct WhatsApp desk.",
    time: "Instant",
    preview: "unlock",
  },
];

export default function RetailerValueProp() {
  const navigate = useNavigate();

  return (
    <section className="relative py-14 sm:py-16 lg:py-24 overflow-hidden section-perf">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[40rem] w-[60rem] rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-amber-200/25 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 2xl:px-12">
        <SectionReveal>
          <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-14">
            <div className="inline-flex items-center gap-2 rounded-full glass-soft px-3 py-1 text-[11px] font-medium text-amber-700 mb-4">
              <Crown className="h-3 w-3" />
              For Retailers & Wholesalers
            </div>
            <h2 className="marcellus text-3xl sm:text-4xl lg:text-5xl text-slate-800 leading-[1.15]">
              Why retailers choose{" "}
              <span className="gold-shimmer italic">RP Gold</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">
              A platform built for serious jewellers — premium catalogue, fair
              trade pricing, and a sales desk that picks up on the first ring.
            </p>
          </div>
        </SectionReveal>

        <Stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-16 lg:mb-20" gap={0.1}>
          {BENEFITS.map((benefit) => (
            <StaggerItem key={benefit.title}>
              <BenefitCard {...benefit} />
            </StaggerItem>
          ))}
        </Stagger>

        <SectionReveal direction="scale">
          <OnboardingFlow />
        </SectionReveal>
      </div>
    </section>
  );
}

function BenefitCard({ icon: Icon, title, description, accent }) {
  return (
    <div className="group relative tilt-on-hover rounded-2xl gold-edge glass-soft p-5 sm:p-6 overflow-hidden hover:shadow-xl hover:shadow-amber-500/15">
      <div className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br ${accent} opacity-30 blur-2xl group-hover:opacity-60 transition-opacity duration-500`} />

      <motion.div
        whileHover={{ rotate: [0, -8, 8, 0], scale: 1.08 }}
        transition={{ duration: 0.6 }}
        className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-200/70 shadow-sm"
      >
        <Icon className="h-5 w-5" />
      </motion.div>

      <h3 className="relative mt-4 marcellus text-lg text-slate-800 group-hover:text-amber-800 transition-colors">
        {title}
      </h3>
      <p className="relative mt-1.5 text-[13px] text-slate-600 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function OnboardingFlow() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { amount: 0.25 });

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(
      () => setActive((a) => (a + 1) % STEPS.length),
      4200
    );
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div
      ref={containerRef}
      className="relative rounded-[28px] bg-white/75 ring-1 ring-white/80 shadow-[0_24px_60px_-24px_rgba(56,100,168,0.25)] overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-32 -right-32 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl" />

      <div className="relative grid lg:grid-cols-12">
        {/* LEFT — header + compact step list + CTA */}
        <div className="lg:col-span-5 p-7 sm:p-9 lg:p-10 flex flex-col">
          <div className="inline-flex self-start items-center gap-2 rounded-full bg-amber-50 ring-1 ring-amber-200 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-800 mb-5">
            <Sparkles className="h-3 w-3" />
            Become a Retailer
          </div>
          <h3 className="marcellus text-3xl lg:text-[2.4rem] text-slate-800 leading-[1.1]">
            Four steps to{" "}
            <span className="gold-shimmer italic">unlock everything.</span>
          </h3>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Fully online onboarding. Approved within 24 hours, full catalogue +
            direct WhatsApp desk the moment your KYC clears.
          </p>

          {/* Compact step list with vertical connector */}
          <div className="mt-7 relative flex-1">
            <div className="absolute left-[19px] top-6 bottom-6 w-px bg-gradient-to-b from-amber-200 via-amber-300 to-amber-200" aria-hidden />
            <div className="space-y-1.5 relative">
              {STEPS.map((step, i) => (
                <CompactStepRow
                  key={step.n}
                  step={step}
                  index={i}
                  isActive={i === active}
                  isComplete={i < active}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-slate-200/70">
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="group btn-gold inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-white"
            >
              Start Registration
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                Free
              </span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-amber-600" />
                24 hr review
              </span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3 w-3 text-sky-600" />
                Bank-grade encryption
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT — animated mock window preview */}
        <div className="lg:col-span-7 relative bg-gradient-to-br from-sky-50/70 via-white/40 to-amber-50/60 border-t lg:border-t-0 lg:border-l border-slate-200/60 p-6 sm:p-9 lg:p-10 flex items-center">
          <div className="pointer-events-none absolute -top-20 -left-20 h-48 w-48 rounded-full bg-amber-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-sky-200/40 blur-3xl" />

          <div className="relative w-full">
            <div className="relative h-[420px] sm:h-[460px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <BigPreview step={STEPS[active]} index={active} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Step indicator dots under preview */}
            <div className="mt-5 flex items-center justify-center gap-1.5">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show step ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === active
                      ? "w-10 bg-gradient-to-r from-amber-400 to-amber-600"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompactStepRow({ step, index, isActive, isComplete, onClick }) {
  const Icon = step.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full text-left rounded-xl px-3 py-3 transition-colors duration-300 ${
        isActive ? "bg-white ring-1 ring-amber-300 shadow-sm" : "hover:bg-white/70"
      }`}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`relative shrink-0 flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-500 ${
            isActive
              ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30"
              : isComplete
                ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
          }`}
        >
          {isComplete ? (
            <Check className="h-4 w-4" strokeWidth={3} />
          ) : (
            <Icon className="h-4 w-4" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-[9px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
                isActive ? "text-amber-700" : "text-slate-400"
              }`}
            >
              Step {step.n}
            </span>
            <span
              className={`shrink-0 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-semibold transition-colors duration-300 ${
                isActive
                  ? "bg-amber-500 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <Clock className="h-2.5 w-2.5" />
              {step.time}
            </span>
          </div>
          <div className="mt-0.5 text-sm font-semibold text-slate-800 truncate">
            {step.title}
          </div>
          <div className="mt-0.5 text-[11.5px] text-slate-500 leading-snug line-clamp-1">
            {step.description}
          </div>
        </div>

        <ArrowRight
          className={`shrink-0 h-4 w-4 transition-all duration-300 ${
            isActive ? "text-amber-500 translate-x-0.5" : "text-slate-300"
          }`}
        />
      </div>
    </button>
  );
}

function MockWindow({ title, icon: Icon, accent = "amber", children }) {
  const accentColor = accent === "emerald" ? "bg-emerald-500" : "bg-amber-500";
  return (
    <div className="relative h-full rounded-2xl bg-white ring-1 ring-slate-200/80 shadow-[0_20px_50px_-22px_rgba(56,100,168,0.28)] overflow-hidden flex flex-col">
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-100 bg-slate-50/80">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
        </div>
        <div className="flex-1 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
          {Icon && <Icon className="h-3 w-3" />}
          {title}
        </div>
        <div className="flex items-center gap-1">
          <span className={`h-1.5 w-1.5 rounded-full ${accentColor} blink-dot`} />
          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
            Live
          </span>
        </div>
      </div>
      <div className="flex-1 p-5 sm:p-6">{children}</div>
    </div>
  );
}

function BigPreview({ step, index }) {
  if (index === 0) return <FormPreview step={step} />;
  if (index === 1) return <DocsPreview step={step} />;
  if (index === 2) return <ReviewPreview step={step} />;
  return <UnlockPreview step={step} />;
}

function FormPreview() {
  return (
    <MockWindow title="rpgold.com / register" icon={Building2}>
      <div className="space-y-4 h-full flex flex-col">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700 mb-1.5">
            Step 1 of 4
          </div>
          <h4 className="marcellus text-2xl text-slate-800 leading-tight">
            Tell us about your business
          </h4>
        </div>

        <div className="space-y-3.5 flex-1">
          <FormField label="Business Name" value="Shah & Sons Jewellers" verified />
          <FormField label="GSTIN" value="24AABCRP1234R1Z2" verified />
          <FormField label="Contact Number" value="+91 98250 12345" verified />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
              Business Type
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill active>Wholesaler</Pill>
              <Pill>Retailer</Pill>
              <Pill>Both</Pill>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-[11px] text-slate-500">
            Auto-saved 2 seconds ago
          </span>
          <span className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-medium text-white">
            Continue
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </MockWindow>
  );
}

function DocsPreview() {
  const docs = [
    { name: "GST_Certificate.pdf", size: "248 KB", status: "done" },
    { name: "PAN_Card.pdf", size: "112 KB", status: "done" },
    { name: "Business_Proof.pdf", size: "456 KB", status: "done" },
    { name: "Shop_Photo.jpg", size: "1.2 MB", status: "uploading", progress: 72 },
  ];
  return (
    <MockWindow title="rpgold.com / kyc-upload" icon={Upload}>
      <div className="space-y-4 h-full flex flex-col">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700 mb-1.5">
            Step 2 of 4
          </div>
          <h4 className="marcellus text-2xl text-slate-800 leading-tight">
            Upload KYC documents
          </h4>
        </div>

        <div className="space-y-2 flex-1">
          {docs.map((doc) => (
            <DocRow key={doc.name} {...doc} />
          ))}

          <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-200 px-3 py-2.5 text-[11px] text-slate-500 hover:border-amber-300 transition-colors">
            <Upload className="h-3 w-3" />
            Drag & drop or browse — max 5 MB per file
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-[11px] text-slate-500">
            3 of 4 uploaded · 1 in progress
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-3.5 py-1.5 text-[12px] font-medium text-slate-500">
            Submit for Review
          </span>
        </div>
      </div>
    </MockWindow>
  );
}

function ReviewPreview() {
  const checks = [
    { label: "Documents received", done: true },
    { label: "GSTIN verified with GST portal", done: true },
    { label: "Business address verified", done: true },
    { label: "Verifying shop photograph", done: false, active: true },
    { label: "Final admin approval", done: false },
  ];
  return (
    <MockWindow title="rpgold.com / kyc-status" icon={ShieldCheck}>
      <div className="space-y-4 h-full flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700 mb-1.5">
              Step 3 of 4
            </div>
            <h4 className="marcellus text-2xl text-slate-800 leading-tight">
              Verifying your application
            </h4>
            <div className="mt-1 text-[11px] text-slate-500">
              Application #RP-2026-0142 · Submitted 14 minutes ago
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-md bg-amber-50 ring-1 ring-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 blink-dot" />
            In Review
          </span>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Progress
            </span>
            <span className="text-[11px] font-semibold text-amber-700">
              78%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "78%" }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600"
            />
          </div>
        </div>

        <div className="space-y-2 flex-1">
          {checks.map((c) => (
            <CheckRow key={c.label} {...c} />
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Bell className="h-3 w-3 text-amber-600" />
            Email notifications enabled
          </div>
          <span className="text-[11px] font-semibold text-slate-700">
            ETA · ~18 hrs
          </span>
        </div>
      </div>
    </MockWindow>
  );
}

function UnlockPreview() {
  const tones = [
    "from-amber-200 via-yellow-100 to-amber-300",
    "from-yellow-200 via-amber-100 to-orange-200",
    "from-amber-100 via-yellow-50 to-amber-200",
    "from-orange-100 via-amber-100 to-yellow-200",
    "from-yellow-100 via-amber-50 to-orange-100",
    "from-amber-200 via-yellow-100 to-amber-200",
  ];
  return (
    <MockWindow title="rpgold.com / catalogue" icon={Gem} accent="emerald">
      <div className="space-y-4 h-full flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700 mb-1.5 inline-flex items-center gap-1">
              <KeyRound className="h-3 w-3" />
              Step 4 of 4 · Unlocked
            </div>
            <h4 className="marcellus text-2xl text-slate-800 leading-tight">
              Welcome, Shah & Sons Jewellers
            </h4>
            <div className="mt-1 text-[11px] text-slate-500">
              Trade pricing live · 2,180+ SKUs available
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-md bg-emerald-50 ring-1 ring-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            <Check className="h-3 w-3" strokeWidth={3} />
            Approved
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {["All Collections", "Polki", "Antique", "Bridal", "Diamond"].map(
            (label, i) => (
              <span
                key={label}
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                  i === 0
                    ? "bg-amber-500 text-white"
                    : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                }`}
              >
                {label}
              </span>
            )
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 flex-1">
          {tones.map((tone, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.45,
                delay: i * 0.06,
                ease: "easeOut",
              }}
              className={`relative rounded-lg bg-gradient-to-br ${tone} ring-1 ring-amber-300/60 overflow-hidden flex items-center justify-center`}
            >
              <ImageIcon className="h-5 w-5 text-amber-700/50" />
              {i === 1 && (
                <span className="absolute top-1.5 left-1.5 inline-flex items-center rounded bg-white/90 px-1.5 py-0.5 text-[8px] font-semibold text-amber-700 ring-1 ring-amber-200">
                  NEW
                </span>
              )}
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3 w-3 text-emerald-600" />
              WhatsApp desk
            </span>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1">
              <IndianRupee className="h-3 w-3 text-amber-600" />
              Trade rates
            </span>
          </div>
          <span className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-medium text-white">
            Open Catalogue
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </MockWindow>
  );
}

function FormField({ label, value, verified }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          {label}
        </span>
        {verified && (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600">
            <Check className="h-2.5 w-2.5" strokeWidth={3} />
            Verified
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 rounded-lg bg-slate-50 ring-1 ring-slate-200 px-3 py-2 text-[12px] text-slate-800 font-medium">
        {value}
      </div>
    </div>
  );
}

function Pill({ active, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
        active
          ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
          : "bg-slate-50 text-slate-600 ring-1 ring-slate-200"
      }`}
    >
      {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
      {children}
    </span>
  );
}

function DocRow({ name, size, status, progress }) {
  const done = status === "done";
  return (
    <div
      className={`flex items-center gap-3 rounded-lg px-3 py-2 ring-1 ${
        done
          ? "bg-emerald-50 ring-emerald-200/80"
          : "bg-amber-50/60 ring-amber-200/70"
      }`}
    >
      <div
        className={`shrink-0 flex h-7 w-7 items-center justify-center rounded-md ${
          done ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
        }`}
      >
        <FileText className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-medium text-slate-800 truncate">
          {name}
        </div>
        {done ? (
          <div className="text-[10px] text-slate-500">{size} · Uploaded</div>
        ) : (
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 h-1 rounded-full bg-amber-100 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600"
              />
            </div>
            <span className="text-[10px] font-semibold text-amber-700">
              {progress}%
            </span>
          </div>
        )}
      </div>
      {done ? (
        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
      ) : (
        <Upload className="h-3.5 w-3.5 text-amber-600 shrink-0 blink-dot" />
      )}
    </div>
  );
}

function CheckRow({ label, done, active }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`shrink-0 flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-500 ${
          done
            ? "bg-emerald-100 text-emerald-700"
            : active
              ? "bg-amber-100 text-amber-700"
              : "bg-slate-100 text-slate-400"
        }`}
      >
        {done ? (
          <Check className="h-3 w-3" strokeWidth={3} />
        ) : active ? (
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 blink-dot" />
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
        )}
      </div>
      <span
        className={`text-[12px] transition-colors duration-500 ${
          done
            ? "text-slate-700 font-medium"
            : active
              ? "text-amber-800 font-medium"
              : "text-slate-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

