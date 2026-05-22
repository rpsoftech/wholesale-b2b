import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Star,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1680&q=72&auto=format&fit=crop",
    eyebrow: "Heritage Collection",
    title: "Bridal gold, crafted for the trade",
    sub: "Polki, Temple and Antique sets — BIS hallmarked, made to order for retail partners across India.",
  },
  {
    src: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1680&q=72&auto=format&fit=crop",
    eyebrow: "The Trade Platform",
    title: "Wholesale jewellery, simplified",
    sub: "Browse the catalogue, raise an enquiry, and route every order through your dedicated trade desk.",
  },
  {
    src: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1680&q=72&auto=format&fit=crop",
    eyebrow: "Since 1998",
    title: "A house built on trust",
    sub: "Twenty-seven years of craftsmanship, certified purity and same-day dispatch — now on one platform.",
  },
];

const slideVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export default function HomeHero() {
  const navigate = useNavigate();
  const [[active], setActive] = useState([0, 0]);

  const paginate = (dir) =>
    setActive(([prev]) => [
      (prev + dir + SLIDES.length) % SLIDES.length,
      dir,
    ]);

  const goTo = (i) =>
    setActive(([prev]) => (i === prev ? [prev, 0] : [i, i > prev ? 1 : -1]));

  // Autoplay — timer restarts whenever the slide changes
  useEffect(() => {
    const id = setTimeout(() => paginate(1), 6000);
    return () => clearTimeout(id);
  }, [active]);

  const slide = SLIDES[active];

  return (
    <section className="p-1">
      <div className="relative h-[78vh] min-h-[520px] max-h-[760px] w-full overflow-hidden rounded-xl bg-slate-950">
      <AnimatePresence initial={false}>
        <motion.div
          key={active}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ opacity: { duration: 0.9, ease: "easeInOut" } }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.16}
          onDragEnd={(_, { offset, velocity }) => {
            const swipe = offset.x + velocity.x * 120;
            if (swipe < -120) paginate(1);
            else if (swipe > 120) paginate(-1);
          }}
          className="absolute inset-0 cursor-grab select-none active:cursor-grabbing"
        >
          {/* Background image with slow Ken-Burns zoom */}
          <motion.img
            src={slide.src}
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
            initial={{ scale: 1.16 }}
            animate={{ scale: 1 }}
            transition={{ duration: 7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Legibility scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/88 via-slate-950/55 to-slate-950/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />

          {/* Slide content */}
          <div className="relative z-10 flex h-full items-center">
            <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12 2xl:px-16">
              <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl pt-10"
              >
                <div className="flex items-center gap-3">
                  <span className="h-px w-10 bg-amber-400" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-amber-300 sm:text-[12px]">
                    {slide.eyebrow}
                  </span>
                </div>
                <h1 className="mt-5 marcellus text-[34px] leading-[1.07] text-white sm:text-5xl lg:text-[60px]">
                  {slide.title}
                </h1>
                <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-white/75 sm:text-[15px]">
                  {slide.sub}
                </p>

                {/* CTAs */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 px-7 py-3.5 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/45"
                  >
                    Become a Retailer
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/catalogue")}
                    className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white ring-1 ring-white/35 transition-colors hover:bg-white/10"
                  >
                    Browse Catalogue
                  </button>
                </div>

                {/* Trust strip */}
                <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/15 pt-6">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[12.5px] text-white/80">
                      <span className="font-semibold text-white">4.9</span> ·
                      150+ retailers
                    </span>
                  </div>
                  <span className="hidden h-4 w-px bg-white/20 sm:block" />
                  <div className="flex items-center gap-1.5 text-[12.5px] text-white/80">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    BIS Hallmarked
                  </div>
                  <span className="hidden h-4 w-px bg-white/20 sm:block" />
                  <div className="text-[12.5px] text-white/80">
                    27 years in the trade
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ---- Fixed controls (do not swipe) ---- */}

      {/* Side arrows */}
      <button
        type="button"
        onClick={() => paginate(-1)}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white/20 sm:flex lg:left-6"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => paginate(1)}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white/20 sm:flex lg:right-6"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Counter + progress dots — bottom */}
      <div className="absolute bottom-7 left-0 right-0 z-20 mx-auto flex max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-12 2xl:px-16">
        <div className="flex items-center gap-2.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active
                  ? "w-9 bg-amber-400"
                  : "w-1.5 bg-white/45 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="marcellus text-2xl text-white">
            {String(active + 1).padStart(2, "0")}
          </span>
          <span className="text-[11px] font-medium text-white/50">
            / {String(SLIDES.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Autoplay progress bar */}
      <motion.div
        key={active}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 6, ease: "linear" }}
        className="absolute bottom-0 left-0 right-0 z-20 h-0.5 origin-left bg-amber-400/80"
      />
      </div>
    </section>
  );
}
