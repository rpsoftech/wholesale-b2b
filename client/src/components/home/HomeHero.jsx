import { useEffect, useState } from "react";
import CmsLink from "./CmsLink";
import { cdnImg } from "../../utils/cdnImage";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useCmsPreviewState, useHomeContent } from "../../content/HomeContentContext";

const ease = [0.22, 1, 0.36, 1];

export default function HomeHero() {
  const { hero } = useHomeContent();
  const SLIDES = (hero.slides || []).filter((s) => s?.image || s?.title);
  const DURATION = Math.max(3, Number(hero.autoplaySeconds) || 6); // seconds per slide
  const count = SLIDES.length;
  const [activeRaw, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // Slides can shrink while editing in the CMS — keep the index in range.
  const active = count ? activeRaw % count : 0;

  const go = (i) => setActive((i + count) % count);

  // CMS preview: show the slide being edited and stop autoplay while editing.
  const { heroSlide } = useCmsPreviewState();
  useEffect(() => {
    if (heroSlide === null) return;
    setActive(heroSlide);
    setPaused(true);
  }, [heroSlide]);

  // Autoplay — restarts on every slide change, holds while hovered.
  useEffect(() => {
    if (paused || count < 2) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % count), DURATION * 1000);
    return () => clearTimeout(id);
  }, [active, paused, count, DURATION]);

  if (!count) return null;
  const slide = SLIDES[active];

  return (
    <section className="bg-ink">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => heroSlide === null && setPaused(false)}
        className="relative h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-ink"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.14}
            onDragEnd={(_, { offset, velocity }) => {
              const swipe = offset.x + velocity.x * 120;
              if (swipe < -110) go(active + 1);
              else if (swipe > 110) go(active - 1);
            }}
            className="absolute inset-0 cursor-grab select-none active:cursor-grabbing"
          >
            {/* Image with slow Ken-Burns zoom */}
            <motion.img
              src={cdnImg(slide.image, 1600)}
              alt=""
              draggable={false}
              decoding="async"
              fetchPriority={active === 0 ? "high" : "auto"}
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: DURATION + 1, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Legibility scrims */}
            <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/5" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />

            {/* Copy */}
            <div className="relative z-10 flex h-full items-center px-5 pb-24 sm:px-10 lg:px-15">
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease }}
                className="max-w-2xl"
              >
                {slide.eyebrow && (
                <div className="flex items-center gap-3">
                  <span className="h-px w-10 bg-gold-bright" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold-bright sm:text-[12px]">
                    {slide.eyebrow}
                  </span>
                </div>
                )}
                <h1 className="mt-5 marcellus text-[36px] leading-[1.06] text-white sm:text-[52px] lg:text-[64px]">
                  {slide.title}
                  {slide.accent && (
                    <>
                      <br />
                      <span className="italic text-gold-bright">{slide.accent}</span>
                    </>
                  )}
                </h1>
                <p className="mt-5 max-w-lg text-[14.5px] leading-relaxed text-white/75 sm:text-base">
                  {slide.sub}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <CmsLink
                    to={hero.primaryCta?.link || "/register"}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-bright to-gold px-7 py-3.5 text-sm font-semibold text-ink shadow-lg shadow-black/20 transition-shadow hover:shadow-gold/40"
                  >
                    {hero.primaryCta?.label || "Become a retail partner"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </CmsLink>
                  {slide.ctaLabel && (
                  <CmsLink
                    to={slide.ctaLink || "/catalogue"}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/10"
                  >
                    {slide.ctaLabel}
                  </CmsLink>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Hallmark badge — top right */}
        {hero.badge?.show !== false && hero.badge?.title && (
        <div className="pointer-events-none absolute right-5 top-6 z-20 hidden items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-white ring-1 ring-white/20 backdrop-blur-md sm:right-10 sm:flex lg:right-15 lg:top-8">
          <BadgeCheck className="h-5 w-5 text-gold-bright" />
          <div className="leading-tight">
            <div className="text-[12.5px] font-semibold">{hero.badge.title}</div>
            {hero.badge.sub && <div className="text-[11px] text-white/65">{hero.badge.sub}</div>}
          </div>
        </div>
        )}

        {/* Bottom bar — numbered progress tabs + arrows */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-6 px-5 pb-8 sm:px-10 lg:px-15">
          <div className="flex flex-1 gap-3 sm:max-w-xl sm:gap-5">
            {SLIDES.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}${s.tab ? `: ${s.tab}` : ""}`}
                aria-current={i === active}
                className="group flex-1 py-2 text-left"
              >
                <div className="relative h-[2px] overflow-hidden rounded-full bg-white/25">
                  {i === active ? (
                    <motion.span
                      key={`${active}-${paused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0 : 1 }}
                      transition={{ duration: paused ? 0 : DURATION, ease: "linear" }}
                      className="absolute inset-0 origin-left bg-gold-bright"
                    />
                  ) : (
                    i < active && <span className="absolute inset-0 bg-white/60" />
                  )}
                </div>
                <div
                  className={`mt-3 hidden items-baseline gap-2 transition-colors sm:flex ${
                    i === active ? "text-white" : "text-white/50 group-hover:text-white/80"
                  }`}
                >
                  <span className="marcellus text-[13px]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="truncate text-[12px] uppercase tracking-[0.16em]">{s.tab}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex shrink-0 gap-2">
            {[
              { dir: -1, Icon: ChevronLeft, label: "Previous slide" },
              { dir: 1, Icon: ChevronRight, label: "Next slide" },
            ].map(({ dir, Icon, label }) => (
              <button
                key={dir}
                type="button"
                onClick={() => go(active + dir)}
                aria-label={label}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-gold-bright hover:text-ink hover:ring-gold-bright"
              >
                <Icon className="h-5 w-5" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
