import CmsLink from "./CmsLink";
import { useHomeContent } from "../../content/HomeContentContext";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Ornament } from "./SectionHead";
import { cdnImg } from "../../utils/cdnImage";

export default function HomeEditorial() {
  const e = useHomeContent().editorial;
  return (
    <section className="overflow-hidden bg-white py-16 sm:py-20 lg:py-28">
      <div className="mx-auto grid w-full items-center gap-14 px-5 sm:px-10 lg:px-15 lg:grid-cols-2 lg:gap-20">
        {/* Imagery */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <div className="aspect-[4/5] overflow-hidden rounded-xl bg-champagne">
            <img
              src={cdnImg(e.image, 1040)}
              alt="Layered gold pendant necklaces"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          {e.insetImage && (
          <div className="absolute -bottom-8 -right-3 hidden w-[44%] overflow-hidden rounded-xl border-[6px] border-white shadow-xl sm:block lg:-right-10">
            <img
              src={cdnImg(e.insetImage, 480)}
              alt="Pearl necklace in a presentation box"
              loading="lazy"
              decoding="async"
              className="aspect-square w-full object-cover"
            />
          </div>
          )}
          {e.badge && (
          <div className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-gold shadow-sm">
            {e.badge}
          </div>
          )}
        </motion.div>

        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            {e.eyebrow}
          </div>
          <h2 className="mt-3 marcellus text-[30px] leading-[1.15] text-ink sm:text-[40px] lg:text-[46px]">
            {e.title}{" "}
            {e.accent && <span className="text-gold">{e.accent}</span>}
          </h2>
          <Ornament className="mt-6" />
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted-ink">
            {e.body}
          </p>

          {e.items?.length > 0 && (
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {e.items.map((it, i) => (
              <li key={i} className="flex items-baseline justify-between gap-4 py-4">
                <span className="marcellus text-[20px] text-ink">{it.name}</span>
                <span className="text-right text-[13px] text-muted-ink">{it.note}</span>
              </li>
            ))}
          </ul>
          )}

          <div className="mt-9 flex flex-wrap gap-3">
            {e.primaryCta?.label && (
            <CmsLink
              to={e.primaryCta.link}
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
            >
              {e.primaryCta.label}
              <ArrowRight className="h-4 w-4 text-gold-bright transition-transform group-hover:translate-x-0.5" />
            </CmsLink>
            )}
            {e.secondaryCta?.label && (
            <CmsLink
              to={e.secondaryCta.link}
              className="inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium text-ink underline decoration-gold/50 underline-offset-[6px] transition-colors hover:text-gold"
            >
              {e.secondaryCta.label}
            </CmsLink>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
