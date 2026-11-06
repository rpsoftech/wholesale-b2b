import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useMotionValue, animate } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronRight, Phone, Mail, Clock, MapPin } from "lucide-react";
import HomeLayout from "../../components/home/HomeLayout";
import { cdnImg } from "../../utils/cdnImage";
import SectionHead, { Ornament } from "../../components/home/SectionHead";
import { CmsIcon } from "../../components/home/cmsIcons";
import CtaLink from "../../components/home/CtaLink";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { DESK_HOURS, useDeskStatus } from "../../utils/deskHours";
import { PageContentProvider, usePageContent } from "../../content/PageContentContext";
import { ABOUT_SECTION_META, DEFAULT_ABOUT_CONTENT } from "../../content/aboutContent";

// All copy and imagery comes from the CMS (/admin/about-cms); the defaults in
// content/aboutContent.js render until something is published.

const CONTAINER = "mx-auto w-full px-5 sm:px-10 lg:px-15";
const EASE = [0.22, 1, 0.36, 1];

const SECTIONS = {
  hero: Hero,
  story: Story,
  pillars: Pillars,
  provenance: Provenance,
  numbers: Numbers,
  promise: RetailerPromise,
  hallmarks: TrustHallmarks,
  showroom: ShowroomCTA,
};

function AboutSections() {
  const { sections } = usePageContent();
  return sections
    .filter((s) => s.enabled !== false && SECTIONS[s.id])
    .map(({ id }) => {
      const Section = SECTIONS[id];
      return (
        <div key={id} data-cms-section={id} className="scroll-mt-16 lg:scroll-mt-[120px]">
          <Section />
        </div>
      );
    });
}

export default function AboutPage() {
  return (
    <PageContentProvider slug="about" defaults={DEFAULT_ABOUT_CONTENT} meta={ABOUT_SECTION_META}>
      <HomeLayout>
        <AboutSections />
      </HomeLayout>
    </PageContentProvider>
  );
}

/* ──────────────────────────────────────────────────────────────────
   HERO — full-bleed photograph, home-hero language
   ────────────────────────────────────────────────────────────────── */
function Hero() {
  const h = usePageContent().hero;
  const facts = h.facts || [];
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      {h.image && (
        <motion.img
          key={h.image}
          src={cdnImg(h.image, 1600)}
          alt=""
          decoding="async"
          fetchPriority="high"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 7, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/75 to-ink/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />

      <div className={`relative ${CONTAINER} flex min-h-[640px] flex-col justify-between pb-10 pt-10 sm:min-h-[680px] lg:min-h-[720px] lg:pt-14`}>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-white/50">
          <Link to="/" className="transition-colors hover:text-gold-bright">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-white/30" />
          <span className="text-white/80">About</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
          className="max-w-2xl py-14"
        >
          {h.eyebrow && (
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-gold-bright" />
              <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright sm:text-[12px]">
                {h.eyebrow}
              </span>
            </div>
          )}
          <h1 className="mt-6 marcellus text-[40px] leading-[1.05] sm:text-[56px] lg:text-[68px]">
            {h.titleLine1}
            {h.titleLine1 && <br />}
            {h.title} {h.accent && <span className="italic text-gold-bright">{h.accent}</span>}
          </h1>
          {h.desc && (
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-base">{h.desc}</p>
          )}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <CtaLink
              cta={h.primaryCta}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-7 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-black/20 transition-shadow hover:shadow-gold/40"
            >
              {h.primaryCta?.label}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </CtaLink>
            <CtaLink
              cta={h.secondaryCta}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/10"
            />
          </div>
        </motion.div>

        {facts.length > 0 && (
          <motion.dl
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
            className="grid grid-cols-2 border-t border-white/15 lg:grid-cols-4"
          >
            {facts.map((f, i) => (
              <div
                key={i}
                className={`flex items-center gap-3.5 py-5 ${i % 2 === 1 ? "pl-5 sm:pl-8" : ""} ${
                  i > 0 ? "lg:border-l lg:border-white/15 lg:pl-8" : ""
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-bright/40 text-gold-bright">
                  <CmsIcon name={f.icon} className="h-[18px] w-[18px]" strokeWidth={1.6} />
                </span>
                <div className="min-w-0 leading-tight">
                  <dd className="marcellus text-[22px] text-white sm:text-[26px]">{f.value}</dd>
                  <dt className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/55">{f.label}</dt>
                </div>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   STORY — editorial photo collage + the manifesto
   ────────────────────────────────────────────────────────────────── */
function Story() {
  const s = usePageContent().story;
  return (
    <section className="overflow-hidden bg-white py-16 sm:py-20 lg:py-28">
      <div className={`${CONTAINER} grid items-center gap-16 lg:grid-cols-2 lg:gap-20`}>
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative mx-auto w-full max-w-[540px]"
        >
          <div className="aspect-[4/5] overflow-hidden rounded-[28px] bg-champagne">
            {s.image && (
              <img src={cdnImg(s.image, 1040)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            )}
          </div>
          {s.insetImage && (
            <div className="absolute -bottom-10 -right-3 hidden w-[46%] overflow-hidden rounded-2xl border-[6px] border-white shadow-xl sm:block lg:-right-10">
              <img src={cdnImg(s.insetImage, 480)} alt="" loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
            </div>
          )}
          {s.seal?.value && (
            <div className="absolute -left-3 top-8 flex h-28 w-28 flex-col items-center justify-center rounded-full bg-ink text-center shadow-xl ring-4 ring-white sm:-left-6">
              <span className="text-[9px] uppercase tracking-[0.24em] text-gold-bright/80">{s.seal.top}</span>
              <span className="marcellus text-[28px] leading-none text-gold-bright">{s.seal.value}</span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/60">{s.seal.bottom}</span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        >
          {s.eyebrow && (
            <div className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">{s.eyebrow}</div>
          )}
          <h2 className="mt-4 marcellus text-[28px] leading-[1.2] text-ink sm:text-[34px] lg:text-[38px]">
            {s.title} {s.accent && <span className="italic text-gold">{s.accent}</span>} {s.rest}
          </h2>
          <Ornament className="mt-7" />

          {(s.items || []).length > 0 && (
            <ol className="mt-8 divide-y divide-line border-y border-line">
              {s.items.map((it, i) => (
                <li key={i} className="flex gap-5 py-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                    <CmsIcon name={it.icon} className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-3">
                      <span className="marcellus text-[13px] text-gold/70">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="marcellus text-[20px] text-ink">{it.title}</h3>
                    </div>
                    <p className="mt-1 text-[14px] leading-relaxed text-muted-ink">{it.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   PILLARS — photo cards
   ────────────────────────────────────────────────────────────────── */
function Pillars() {
  const p = usePageContent().pillars;
  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <SectionHead eyebrow={p.eyebrow} title={p.title} accent={p.accent} desc={p.desc} />

        <div className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-14 lg:gap-7">
          {(p.items || []).map((it, i) => (
            <motion.article
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.1, ease: EASE }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-300 hover:shadow-[0_24px_48px_-24px_rgba(27,22,17,0.35)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-champagne">
                {it.image && (
                  <img
                    src={cdnImg(it.image, 700)}
                    alt={it.title || ""}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <span className="absolute right-5 top-4 marcellus text-[40px] italic leading-none text-white/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="absolute inset-x-0 bottom-0 flex items-end gap-3.5 p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink/60 text-gold-bright ring-1 ring-gold-bright/40 backdrop-blur-sm">
                    <CmsIcon name={it.icon} className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="marcellus text-[26px] leading-none text-white">{it.title}</h3>
                    {it.sub && (
                      <div className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.22em] text-gold-bright">{it.sub}</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                {it.body && <p className="mb-6 text-[14px] leading-relaxed text-muted-ink">{it.body}</p>}
                {(it.features || []).length > 0 && (
                  <ul className="mt-auto space-y-2 border-t border-line pt-5">
                    {it.features.map((f, j) => (
                      <li key={j} className="flex items-start gap-2.5 text-[13px] text-ink/80">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.8} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   PROVENANCE — chain of custody (ink band)
   ────────────────────────────────────────────────────────────────── */
function Provenance() {
  const p = usePageContent().provenance;
  return (
    <section id="provenance" className="relative scroll-mt-28 overflow-hidden bg-ink py-20 text-white sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

      <div className={`relative ${CONTAINER}`}>
        <SectionHead dark eyebrow={p.eyebrow} title={p.title} accent={p.accent} desc={p.desc} />

        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {(p.steps || []).map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group relative bg-ink p-7 transition-colors duration-300 hover:bg-ink-soft sm:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-bright/40 text-gold-bright transition-colors group-hover:bg-gold-bright group-hover:text-ink">
                  <CmsIcon name={s.icon} className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <span className="marcellus text-[44px] leading-none text-white/10">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="mt-7 text-[11px] font-medium uppercase tracking-[0.24em] text-gold-bright">
                Step {String(i + 1).padStart(2, "0")}
                {s.label ? ` · ${s.label}` : ""}
              </div>
              <h3 className="mt-2.5 marcellus text-[21px] leading-snug">{s.title}</h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/60">{s.body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   NUMBERS — animated ledger of facts
   ────────────────────────────────────────────────────────────────── */
function Numbers() {
  const n = usePageContent().numbers;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="bg-white py-16 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <SectionHead eyebrow={n.eyebrow} title={n.title} accent={n.accent} desc={n.desc} />
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:mt-14 lg:grid-cols-4">
          {(n.stats || []).map((s, i) => (
            <Stat key={i} {...s} inView={inView} />
          ))}
        </dl>
      </div>
    </section>
  );
}

function Stat({ value = 0, prefix = "", suffix = "", label, sub, icon, inView }) {
  const target = Number(value) || 0;
  const mv = useMotionValue(0);
  const fmt = (v) => (Number.isInteger(target) ? Math.round(v).toLocaleString("en-IN") : v.toFixed(1));
  const [display, setDisplay] = useState(fmt(0));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, target, { duration: 1.4, ease: EASE, onUpdate: (v) => setDisplay(fmt(v)) });
    return controls.stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target, mv]);

  return (
    <div className="group bg-white p-5 transition-colors duration-300 hover:bg-ivory sm:p-7">
      <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-ink/80 sm:text-[10.5px]">
        <CmsIcon name={icon} className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.8} />
        <span className="truncate">{sub}</span>
      </div>
      <dd className="mt-5 marcellus text-[32px] leading-none text-ink sm:text-[44px] lg:text-[52px]">
        {prefix}
        <span className="tabular-nums">{display}</span>
        <span className="text-gold">{suffix}</span>
      </dd>
      <dt className="mt-3 text-[12px] uppercase tracking-[0.14em] text-ink/70 sm:text-[12.5px]">{label}</dt>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   RETAILER PROMISE — photo + promises
   ────────────────────────────────────────────────────────────────── */
function RetailerPromise() {
  const p = usePageContent().promise;
  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative lg:col-span-5"
        >
          <div className="aspect-[4/5] overflow-hidden rounded-[28px] bg-champagne">
            {p.image && <img src={cdnImg(p.image, 600)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />}
          </div>
          {(p.card?.eyebrow || p.card?.text) && (
            <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/95 p-5 shadow-xl backdrop-blur sm:inset-x-8 sm:bottom-8">
              <div className="text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold">{p.card.eyebrow}</div>
              <p className="mt-1.5 marcellus text-[18px] leading-snug text-ink">{p.card.text}</p>
            </div>
          )}
        </motion.div>

        <div className="lg:col-span-7">
          <SectionHead align="left" eyebrow={p.eyebrow} title={p.title} accent={p.accent} desc={p.desc} />
          <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {(p.items || []).map((it, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className="group flex gap-4 border-t border-line py-5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors group-hover:bg-ink group-hover:text-gold-bright">
                  <CmsIcon name={it.icon} className="h-[18px] w-[18px]" strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <h3 className="marcellus text-[18px] leading-tight text-ink">{it.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-muted-ink">{it.body}</p>
                </div>
              </motion.li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink
              cta={p.primaryCta}
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
            >
              {p.primaryCta?.label}
              <ArrowRight className="h-4 w-4 text-gold-bright transition-transform group-hover:translate-x-0.5" />
            </CtaLink>
            <CtaLink
              cta={p.secondaryCta}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   TRUST HALLMARKS — certification strip
   ────────────────────────────────────────────────────────────────── */
function TrustHallmarks() {
  const h = usePageContent().hallmarks;
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className={CONTAINER}>
        <SectionHead eyebrow={h.eyebrow} title={h.title} accent={h.accent} />
        <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {(h.items || []).map((s, i) => (
            <li key={i} className="group flex flex-col items-center bg-white px-4 py-7 text-center transition-colors duration-300 hover:bg-ivory">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors group-hover:bg-ink group-hover:text-gold-bright">
                <CmsIcon name={s.icon} className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div className="mt-4 marcellus text-[15px] leading-tight text-ink">{s.label}</div>
              <div className="mt-1 text-[12px] text-muted-ink">{s.sub}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────
   SHOWROOM CTA — visit / contact panel
   ────────────────────────────────────────────────────────────────── */
function ShowroomCTA() {
  const s = usePageContent().showroom;
  const { waLink, phoneDisplay } = useSiteSettings();
  const { open } = useDeskStatus();

  return (
    <section className="bg-white px-5 pb-16 sm:px-10 sm:pb-20 lg:px-15 lg:pb-24">
      <div className="relative mx-auto grid w-full overflow-hidden rounded-[28px] bg-ink text-white lg:grid-cols-12">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />

        <div className="relative p-7 sm:p-10 lg:col-span-7 lg:p-14">
          {s.eyebrow && (
            <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright">
              <MapPin className="h-3.5 w-3.5" />
              {s.eyebrow}
            </div>
          )}
          <h2 className="mt-4 marcellus text-[32px] leading-[1.1] sm:text-[44px]">
            {s.title} {s.accent && <span className="italic text-gold-bright">{s.accent}</span>}
          </h2>
          {s.desc && <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/65">{s.desc}</p>}

          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2">
            <div className="bg-ink p-5">
              <div className="text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold-bright">Showroom</div>
              <div className="mt-2 flex gap-2.5 text-[13.5px] leading-snug text-white/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright/70" />
                <span>
                  {s.addressLine1}
                  {s.addressLine2 && <br />}
                  {s.addressLine2}
                </span>
              </div>
            </div>
            <div className="bg-ink p-5">
              <div className="text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold-bright">Trade desk</div>
              <div className="mt-2 space-y-1.5 text-[13.5px] text-white/85">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold-bright/70" />
                  <span className="truncate">{phoneDisplay}</span>
                </div>
                {s.email && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-gold-bright/70" />
                    <span className="truncate">{s.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.24em] text-gold-bright">
                <Clock className="h-3.5 w-3.5" />
                Vault hours
              </div>
              {open ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-200 ring-1 ring-emerald-300/40">
                  <span className="blink-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Open now
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-white/70 ring-1 ring-white/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
                  Closed now
                </span>
              )}
            </div>
            <ul className="mt-4 grid gap-2 text-[13.5px] sm:grid-cols-3 sm:gap-4">
              {DESK_HOURS.map((h) => (
                <li key={h.key} className="flex justify-between gap-3 sm:block">
                  <span className="text-white/55 sm:block sm:text-[11px] sm:uppercase sm:tracking-[0.16em]">{h.day}</span>
                  <span className={`marcellus sm:mt-1 sm:block ${h.open == null ? "text-gold-bright/85" : "text-white"}`}>{h.time}</span>
                </li>
              ))}
            </ul>
            {s.teaNote && (
              <p className="mt-4 border-t border-white/10 pt-4 text-[12.5px] leading-relaxed text-white/55">
                <span className="text-gold-bright">Free tea included —</span> {s.teaNote}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <CtaLink
              cta={s.primaryCta}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-7 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-gold/25 transition-shadow hover:shadow-gold/45"
            >
              {s.primaryCta?.label}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </CtaLink>
            {s.whatsappLabel && (
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                {s.whatsappLabel}
              </a>
            )}
          </div>
        </div>

        <div className="relative min-h-[280px] lg:col-span-5 lg:min-h-0">
          {s.image && (
            <img src={cdnImg(s.image, 1200)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent lg:bg-gradient-to-r" />
        </div>
      </div>
    </section>
  );
}
