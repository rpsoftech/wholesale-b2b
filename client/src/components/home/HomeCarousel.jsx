import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Horizontal scroll-snap carousel for the home rails.
 *
 * Prev / Next enable themselves only when there is more to scroll in that
 * direction — so a short list (everything fits) shows both disabled, and as
 * the list grows the arrows switch on automatically. Swipe / trackpad work
 * natively; the arrows page by one visible "screen" of items.
 *
 * `itemClassName` sets each slide's width per breakpoint, e.g.
 *   "w-[46%] sm:w-[31%] lg:w-[15.5%]"
 */
export function useCarousel() {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const prev = el.scrollLeft > 4;
    const next = el.scrollLeft < max - 4;
    // Bail out when unchanged so the effect below doesn't re-render forever.
    setEdges((e) => (e.prev === prev && e.next === next ? e : { prev, next }));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    // Re-check when the track or its content resizes (data loads, viewport).
    const ro = new ResizeObserver(update);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  });

  const scroll = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return { trackRef, edges, scroll };
}

export function CarouselArrows({ edges, scroll, className = "" }) {
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed";
  const on = "border-ink bg-ink text-white hover:border-gold hover:bg-gold";
  const off = "border-line bg-white text-ink/25";
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => scroll(-1)}
        disabled={!edges.prev}
        aria-label="Previous"
        className={`${btn} ${edges.prev ? on : off}`}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        disabled={!edges.next}
        aria-label="Next"
        className={`${btn} ${edges.next ? on : off}`}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

export function CarouselTrack({ trackRef, children, gapClass = "gap-5" }) {
  return (
    <div
      ref={trackRef}
      className={`flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${gapClass}`}
    >
      {children}
    </div>
  );
}
