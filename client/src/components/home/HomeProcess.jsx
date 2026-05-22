import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UserPlus,
  ShieldCheck,
  LayoutGrid,
  MessageCircle,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import SectionHead from "./SectionHead";

const STEPS = [
  {
    icon: UserPlus,
    title: "Register your business",
    desc: "Sign up with your shop details and GSTIN — it takes under three minutes.",
  },
  {
    icon: ShieldCheck,
    title: "Complete KYC",
    desc: "Upload four documents. Our team verifies and approves within 24 hours.",
  },
  {
    icon: LayoutGrid,
    title: "Browse the catalogue",
    desc: "Unlock 2,000+ designs with live trade pricing, weights and purity.",
  },
  {
    icon: MessageCircle,
    title: "Enquire & order",
    desc: "Raise an enquiry — your dedicated desk confirms quote and dispatch.",
  },
];

export default function HomeProcess() {
  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      {/* faint decorative wash */}
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-amber-50 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-amber-50 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Getting Started"
          title="From sign-up to"
          accent="first order"
          desc="A simple, four-step onboarding built for busy retail counters."
        />

        <div className="relative mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative"
            >
              {/* Connector chevron (desktop) */}
              {i < STEPS.length - 1 && (
                <div className="absolute -right-3 top-10 z-10 hidden lg:block">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-amber-200 bg-white text-amber-600 shadow-sm">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}

              <div className="group relative h-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-300 hover:shadow-[0_26px_52px_-26px_rgba(120,80,10,0.5)]">
                {/* Top gold accent bar (on hover) */}
                <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-amber-300 via-amber-500 to-amber-600 transition-transform duration-300 group-hover:scale-x-100" />

                {/* Watermark number */}
                <span className="pointer-events-none absolute -right-1 top-1 marcellus text-[64px] font-medium leading-none text-slate-100 transition-colors duration-300 group-hover:text-amber-100">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Icon tile */}
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white ring-1 ring-slate-900/10 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-amber-600 group-hover:text-slate-900 group-hover:shadow-lg group-hover:shadow-amber-500/30">
                  <s.icon className="h-6 w-6" strokeWidth={1.6} />
                </div>

                <div className="relative mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">
                  Step {i + 1}
                </div>
                <h3 className="marcellus relative mt-1.5 text-[19px] leading-snug text-slate-900">
                  {s.title}
                </h3>
                <p className="relative mt-2 text-[13px] leading-relaxed text-slate-500">
                  {s.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-11 flex flex-col items-center gap-3"
        >
          <Link
            to="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-[13px] font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-xl hover:shadow-amber-500/35"
          >
            Start your registration
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <p className="text-[12px] text-slate-400">
            Free to join · Approval within 24 hours
          </p>
        </motion.div>
      </div>
    </section>
  );
}
