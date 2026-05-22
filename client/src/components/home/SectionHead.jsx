import { motion } from "framer-motion";

/** Shared centered section heading — eyebrow, serif title, gold rule. */
export default function SectionHead({ eyebrow, title, accent, desc }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-2xl text-center"
    >
      {eyebrow && (
        <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700">
          {eyebrow}
        </div>
      )}
      <h2 className="mt-2.5 marcellus text-[26px] sm:text-[34px] lg:text-[38px] leading-tight text-slate-900">
        {title}
        {accent && <span className="text-amber-700"> {accent}</span>}
      </h2>
      <div className="mx-auto mt-4 h-px w-12 bg-amber-500" />
      {desc && (
        <p className="mt-4 text-[13.5px] sm:text-[14px] leading-relaxed text-slate-500">
          {desc}
        </p>
      )}
    </motion.div>
  );
}
