import CmsLink from "./CmsLink";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CmsIcon } from "./cmsIcons";
import { useHomeContent } from "../../content/HomeContentContext";
import SectionHead from "./SectionHead";

export default function HomeProcess() {
  const p = useHomeContent().process;
  const STEPS = p.steps || [];
  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
        <SectionHead
          eyebrow={p.eyebrow}
          title={p.title}
          accent={p.accent}
          desc={p.desc}
        />

        <ol className={`relative mt-14 grid gap-10 sm:grid-cols-2 lg:gap-6 ${["lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4"][Math.min(STEPS.length, 4) - 1] || "lg:grid-cols-4"}`}>
          {/* Connecting rule (desktop) */}
          <span
            aria-hidden
            className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-gold/0 via-gold/40 to-gold/0 lg:block"
          />
          {STEPS.map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative text-center"
            >
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-white text-gold shadow-[0_10px_30px_-12px_rgba(154,116,49,0.45)]">
                <CmsIcon name={s.icon} className="h-6 w-6" strokeWidth={1.6} />
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-6 marcellus text-[20px] text-ink">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[250px] text-[13.5px] leading-relaxed text-muted-ink">
                {s.desc}
              </p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col items-center gap-3">
          {p.cta?.label && (
          <CmsLink
            to={p.cta.link}
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
          >
            {p.cta.label}
            <ArrowRight className="h-4 w-4 text-gold-bright transition-transform group-hover:translate-x-0.5" />
          </CmsLink>
          )}
          {p.note && <p className="text-[12.5px] text-muted-ink">{p.note}</p>}
        </div>
      </div>
    </section>
  );
}
