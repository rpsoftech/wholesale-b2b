import { motion } from "framer-motion";

/** Small diamond ornament flanked by hairlines — the storefront's signature rule. */
export function Ornament({ dark = false, className = "" }) {
  const line = dark ? "bg-gold-bright/50" : "bg-gold/40";
  const gem = dark ? "bg-gold-bright" : "bg-gold";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-hidden>
      <span className={`h-px w-8 ${line}`} />
      <span className={`h-1.5 w-1.5 rotate-45 ${gem}`} />
      <span className={`h-px w-8 ${line}`} />
    </span>
  );
}

/** Shared section heading — eyebrow, serif title with gold accent, optional copy. */
export default function SectionHead({
  eyebrow,
  title,
  accent,
  desc,
  align = "center",
  dark = false,
  className = "",
}) {
  const centered = align === "center";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`${centered ? "mx-auto max-w-2xl text-center" : "max-w-xl"} ${className}`}
    >
      {eyebrow && (
        <div
          className={`text-[11px] font-medium uppercase tracking-[0.32em] ${
            dark ? "text-gold-bright" : "text-gold"
          }`}
        >
          {eyebrow}
        </div>
      )}
      <h2
        className={`mt-3 marcellus text-[28px] leading-[1.15] sm:text-[36px] lg:text-[42px] ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        {title}
        {accent && (
          <span className={dark ? "text-gold-bright" : "text-gold"}> {accent}</span>
        )}
      </h2>
      {centered && <Ornament dark={dark} className="mt-5" />}
      {desc && (
        <p
          className={`mt-4 text-[14px] leading-relaxed sm:text-[15px] ${
            dark ? "text-white/65" : "text-muted-ink"
          }`}
        >
          {desc}
        </p>
      )}
    </motion.div>
  );
}
