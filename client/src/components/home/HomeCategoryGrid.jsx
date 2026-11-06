import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHead from "./SectionHead";
import { categoryImage, useHomeCategories } from "./homeData";
import { useCarousel, CarouselArrows, CarouselTrack } from "./HomeCarousel";
import { useHomeContent } from "../../content/HomeContentContext";
import { cdnImg } from "../../utils/cdnImage";

function CategorySkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] rounded-t-full bg-champagne" />
      <div className="mx-auto mt-4 h-4 w-20 rounded bg-champagne" />
    </div>
  );
}

const ITEM = "w-[calc((100%-16px)/2.2)] shrink-0 snap-start sm:w-[calc((100%-40px)/3)] lg:w-[calc((100%-100px)/6)]";

export default function HomeCategoryGrid() {
  const { loading, categories } = useHomeCategories();
  const c = useHomeContent().categories;
  const { trackRef, edges, scroll } = useCarousel();

  // Facets unavailable and nothing to show — skip the section entirely.
  if (!loading && categories.length === 0) return null;

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full px-5 sm:px-10 lg:px-15">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead
            align="left"
            eyebrow={c.eyebrow}
            title={c.title}
            accent={c.accent}
            desc={c.desc}
          />
          <CarouselArrows edges={edges} scroll={scroll} className="self-end sm:self-auto" />
        </div>

        <div className="mt-10">
          <CarouselTrack trackRef={trackRef} gapClass="gap-4 sm:gap-5">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={ITEM}>
                    <CategorySkeleton />
                  </div>
                ))
              : categories.map((cat, i) => (
                  <motion.div
                    key={cat.slug}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: Math.min(i, 5) * 0.06 }}
                    className={ITEM}
                  >
                    <Link to={`/catalogue/${cat.slug}`} className="group block text-center">
                      <div className="relative rounded-t-full p-1.5 ring-1 ring-line transition-colors duration-300 group-hover:ring-gold/60">
                        <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-champagne">
                          <img
                            src={cdnImg(c.images?.[cat.slug] || categoryImage(cat), 600)}
                            alt={cat.name}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        </div>
                      </div>
                      <h3 className="mt-4 marcellus text-[19px] text-ink transition-colors group-hover:text-gold">
                        {cat.name}
                      </h3>
                      <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium uppercase tracking-[0.16em] text-muted-ink transition-colors group-hover:text-gold">
                        {cat.productCount > 0
                          ? `${cat.productCount} ${cat.productCount === 1 ? "design" : "designs"}`
                          : "Explore"}
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </motion.div>
                ))}
          </CarouselTrack>
        </div>
      </div>
    </section>
  );
}
