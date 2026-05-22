import { motion } from "framer-motion";
import { Award, Tag, Truck, ShieldCheck } from "lucide-react";
import SectionHead from "./SectionHead";

const VALUES = [
  {
    icon: Award,
    title: "BIS Hallmarked",
    desc: "Every gram certified with a HUID tag — full traceability from showroom to ledger.",
  },
  {
    icon: Tag,
    title: "Trade-only Pricing",
    desc: "One transparent rate for every approved retailer, locked the moment you raise a quote.",
  },
  {
    icon: Truck,
    title: "Same-day Dispatch",
    desc: "Confirmed orders ship the same evening — pan-India, fully insured in transit.",
  },
  {
    icon: ShieldCheck,
    title: "KYC in 24 Hours",
    desc: "A quick, document-light verification unlocks the full private catalogue.",
  },
];

export default function HomeWhyUs() {
  return (
    <section className="bg-[#faf8f2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Why RP Gold"
          title="Built for the"
          accent="wholesale floor"
          desc="A private B2B platform purpose-built for jewellery retailers — not a consumer storefront."
        />

        {/* Value props */}
        <div className="mt-11 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: (i % 4) * 0.07 }}
              className="rounded-2xl bg-white p-6 ring-1 ring-slate-200"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                <v.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 marcellus text-lg text-slate-900">
                {v.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">
                {v.desc}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
