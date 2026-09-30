import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import SectionHead from "./SectionHead";
import { useCarousel, CarouselArrows } from "./HomeCarousel";
import { useHomeContent } from "../../content/HomeContentContext";

const initials = (name = "") =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export default function HomeTestimonials() {
  const t = useHomeContent().testimonials;
  const REVIEWS = t.reviews || [];
  const { trackRef, edges, scroll } = useCarousel();
  if (!REVIEWS.length) return null;

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead
            align="left"
            eyebrow={t.eyebrow}
            title={t.title}
            className="lg:max-w-2xl"
            accent={t.accent}
          />
          <div className="flex items-center gap-4">
            {t.rating && (
            <div className="flex items-center gap-2 text-[13px] text-muted-ink">
              <span className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold-bright text-gold-bright" />
                ))}
              </span>
              <span>
                <span className="font-semibold text-ink">{t.rating}</span> {t.ratingNote}
              </span>
            </div>
            )}
            <CarouselArrows edges={edges} scroll={scroll} className="hidden sm:flex" />
          </div>
        </div>

        <div
          ref={trackRef}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden scroll-px-5 px-5 sm:-mx-10 lg:-mx-15 sm:scroll-px-10 lg:scroll-px-15 sm:px-10 lg:px-15 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {REVIEWS.map((r, i) => (
            <motion.figure
              key={i}
              data-card
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: Math.min(i, 3) * 0.07 }}
              className="flex w-[85%] shrink-0 snap-start flex-col rounded-xl border border-line bg-ivory p-7 sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
            >
              <Quote className="h-7 w-7 text-gold-bright" strokeWidth={1.5} />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink/85">
                {r.quote}
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-semibold text-gold-bright">
                  {initials(r.name)}
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-ink">{r.name}</div>
                  <div className="truncate text-[12px] text-muted-ink">
                    {r.business} · {r.city}
                  </div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
