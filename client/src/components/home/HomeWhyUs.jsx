import { motion } from "framer-motion";
import SectionHead from "./SectionHead";
import { CmsIcon } from "./cmsIcons";
import { useHomeContent } from "../../content/HomeContentContext";

export default function HomeWhyUs() {
  const w = useHomeContent().whyUs;
  const FACTS = w.facts || [];
  const VALUES = w.values || [];
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-white sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto grid w-full gap-14 px-5 sm:px-10 lg:px-15 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionHead
            dark
            align="left"
            eyebrow={w.eyebrow}
            title={w.title}
            accent={w.accent}
            desc={w.desc}
          />

          {FACTS.length > 0 && (
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10">
            {FACTS.map((f, i) => (
              <div key={i} className="bg-ink px-6 py-6">
                <dd className="marcellus text-[34px] leading-none text-gold-bright">{f.value}</dd>
                <dt className="mt-2 text-[12px] uppercase tracking-[0.16em] text-white/55">
                  {f.label}
                </dt>
              </div>
            ))}
          </dl>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:self-center">
          {VALUES.map((v, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group rounded-xl border border-white/10 bg-white/[0.03] p-7 transition-colors duration-300 hover:border-gold-bright/40 hover:bg-white/[0.06]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-bright/40 text-gold-bright transition-colors group-hover:bg-gold-bright group-hover:text-ink">
                <CmsIcon name={v.icon} className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-6 marcellus text-[21px]">{v.title}</h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/60">{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
