import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SectionHead from "./SectionHead";
import CatalogueProductCard from "../catalogue/CatalogueProductCard";
import { useMemo } from "react";
import { useHomeProducts } from "./homeData";
import { useHomeContent } from "../../content/HomeContentContext";
import { useCarousel, CarouselArrows, CarouselTrack } from "./HomeCarousel";

const ITEM =
  "w-[calc((100%-16px)/2.1)] shrink-0 snap-start md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)] xl:w-[calc((100%-80px)/5)]";

const SOURCE_FILTER = {
  new: { isNewArrival: true },
  featured: { isFeatured: true },
  bestseller: { isBestSeller: true },
  all: {},
};

function CardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] rounded-xl bg-champagne" />
      <div className="mt-3 h-4 w-3/4 rounded bg-champagne" />
      <div className="mt-2 h-3 w-1/2 rounded bg-champagne" />
      <div className="mt-3 h-9 rounded-lg bg-champagne" />
    </div>
  );
}

export default function HomeArrivals() {
  const a = useHomeContent().arrivals;
  const limit = Math.min(24, Math.max(4, Number(a.limit) || 12));
  // Memoised on its inputs so the fetch only re-runs when the CMS changes them.
  const params = useMemo(
    () => ({ ...(SOURCE_FILTER[a.source] || SOURCE_FILTER.new), limit, page: 1 }),
    [a.source, limit]
  );
  const { loading, products, error } = useHomeProducts(params);
  const { trackRef, edges, scroll } = useCarousel();

  // Nothing new to show (or the API is down) — skip the rail entirely.
  if (!loading && (error || products.length === 0)) return null;

  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead
            align="left"
            eyebrow={a.eyebrow}
            title={a.title}
            accent={a.accent}
            desc={a.desc}
          />
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <Link
              to="/catalogue"
              className="group inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <CarouselArrows edges={edges} scroll={scroll} />
          </div>
        </div>

        <div className="mt-10">
          <CarouselTrack trackRef={trackRef} gapClass="gap-4 md:gap-5">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={ITEM}>
                    <CardSkeleton />
                  </div>
                ))
              : products.map((p) => (
                  <div key={p.id} className={ITEM}>
                    <CatalogueProductCard product={p} />
                  </div>
                ))}
          </CarouselTrack>
        </div>
      </div>
    </section>
  );
}
