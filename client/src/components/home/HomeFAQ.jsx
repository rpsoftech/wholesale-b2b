import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import SectionHead from "./SectionHead";

const FAQS = [
  {
    q: "Who can register on RP Gold?",
    a: "RP Gold is a trade-only platform. Registration is open to jewellery retailers, showrooms and wholesalers with a valid GSTIN. We do not sell to individual consumers.",
  },
  {
    q: "How long does KYC approval take?",
    a: "Once you upload your four documents — GST certificate, PAN, business proof and a shop photograph — our team reviews and approves within 24 working hours.",
  },
  {
    q: "Is there a minimum order quantity?",
    a: "The minimum order is a single piece. Bulk tiers and trade pricing are shared privately on enquiry, so you order exactly what your counter needs.",
  },
  {
    q: "How is pricing shown?",
    a: "Public visitors see designs without prices. Approved retailers raise an enquiry and receive a private quotation locked to the day's trade rate.",
  },
  {
    q: "Do you dispatch across India?",
    a: "Yes. Orders confirmed before 2 PM IST ship the same evening, fully insured in transit, through bullion-grade logistics partners to all thirty cities we serve.",
  },
  {
    q: "What certification do products carry?",
    a: "Every piece is BIS hallmarked with a unique HUID tag and ships with an authenticity card — full traceability from our atelier to your ledger.",
  },
];

function FaqItem({ item, open, onToggle }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-[14px] font-semibold text-slate-900">
          {item.q}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
            open ? "rotate-45 bg-slate-900 text-white" : "bg-amber-50 text-amber-700"
          }`}
        >
          <Plus className="h-4 w-4" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="px-5 pb-5 text-[13px] leading-relaxed text-slate-500">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HomeFAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[820px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Questions"
          title="Things retailers"
          accent="ask us"
          desc="Everything you need to know before opening a trade account."
        />

        <div className="mt-11 space-y-3">
          {FAQS.map((item, i) => (
            <FaqItem
              key={item.q}
              item={item}
              open={open === i}
              onToggle={() => setOpen(open === i ? -1 : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
