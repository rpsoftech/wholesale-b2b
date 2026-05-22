import { motion } from "framer-motion";
import { UserPlus, ShieldCheck, LayoutGrid, MessageCircle } from "lucide-react";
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
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Getting Started"
          title="From sign-up to"
          accent="first order"
          desc="A simple, four-step onboarding built for busy retail counters."
        />

        <div className="relative mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* connecting line (desktop) */}
          <div className="pointer-events-none absolute left-0 right-0 top-6 hidden h-px bg-slate-200 lg:block" />

          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="relative"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white ring-4 ring-white">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="mt-1.5 marcellus text-lg text-slate-900">
                {s.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">
                {s.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
