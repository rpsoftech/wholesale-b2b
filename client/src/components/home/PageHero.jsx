import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Ornament } from "./SectionHead";
import { cdnImg } from "../../utils/cdnImage";

/**
 * Inner-page banner in the home page's language — espresso ink band, gold
 * eyebrow, Marcellus title with a gold accent, diamond ornament.
 *
 *   <PageHero
 *     eyebrow="Our story"
 *     title="A house built"
 *     accent="on trust"
 *     desc="…"
 *     crumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
 *     image="https://…"      // optional background photo
 *   >
 *     {optional extra content, e.g. search or chips}
 *   </PageHero>
 */
export default function PageHero({
  eyebrow,
  title,
  accent,
  desc,
  crumbs,
  image,
  align = "center",
  children,
  className = "",
}) {
  const centered = align === "center";
  return (
    <section className={`relative overflow-hidden bg-ink text-white ${className}`}>
      {image && (
        <>
          <img
            src={cdnImg(image, 1600)}
            alt=""
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
        </>
      )}
      <div className="pointer-events-none absolute -left-32 -top-24 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`relative mx-auto w-full px-5 py-14 sm:px-10 sm:py-16 lg:px-15 lg:py-20 ${
          centered ? "text-center" : ""
        }`}
      >
        {crumbs?.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className={`mb-6 flex flex-wrap items-center gap-1.5 text-[12px] text-white/50 ${
              centered ? "justify-center" : ""
            }`}
          >
            {crumbs.map((c, i) => (
              <span key={c.label} className="inline-flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-3 w-3 text-white/30" />}
                {c.to ? (
                  <Link to={c.to} className="transition-colors hover:text-gold-bright">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-white/80">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {eyebrow && (
          <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
            {eyebrow}
          </div>
        )}
        <h1
          className={`mt-3 marcellus text-[32px] leading-[1.1] sm:text-[44px] lg:text-[52px] ${
            centered ? "mx-auto max-w-3xl" : "max-w-3xl"
          }`}
        >
          {title}
          {accent && <span className="italic text-gold-bright"> {accent}</span>}
        </h1>
        {centered && <Ornament dark className="mt-5" />}
        {desc && (
          <p
            className={`mt-5 text-[14.5px] leading-relaxed text-white/70 sm:text-[15px] ${
              centered ? "mx-auto max-w-xl" : "max-w-xl"
            }`}
          >
            {desc}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </motion.div>
    </section>
  );
}
