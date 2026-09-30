import HomeLayout from "../../components/home/HomeLayout";
import HomeHero from "../../components/home/HomeHero";
import HomeTrustBar from "../../components/home/HomeTrustBar";
import HomeCategoryGrid from "../../components/home/HomeCategoryGrid";
import HomeArrivals from "../../components/home/HomeArrivals";
import HomeEditorial from "../../components/home/HomeEditorial";
import HomeWhyUs from "../../components/home/HomeWhyUs";
import HomeProcess from "../../components/home/HomeProcess";
import HomeTestimonials from "../../components/home/HomeTestimonials";
import HomeFAQ from "../../components/home/HomeFAQ";
import HomeJoinCTA from "../../components/home/HomeJoinCTA";
import { HomeContentProvider, useHomeContent } from "../../content/HomeContentContext";

// CMS section id → component. Order and visibility come from the CMS.
const SECTIONS = {
  hero: HomeHero,
  trustBar: HomeTrustBar,
  categories: HomeCategoryGrid,
  arrivals: HomeArrivals,
  editorial: HomeEditorial,
  whyUs: HomeWhyUs,
  process: HomeProcess,
  testimonials: HomeTestimonials,
  faq: HomeFAQ,
  cta: HomeJoinCTA,
};

function HomeSections() {
  const { sections } = useHomeContent();
  return sections
    .filter((s) => s.enabled !== false && SECTIONS[s.id])
    .map(({ id }) => {
      const Section = SECTIONS[id];
      // scroll-mt clears the fixed header when the CMS preview jumps here.
      return (
        <div key={id} data-cms-section={id} className="scroll-mt-16 lg:scroll-mt-[120px]">
          <Section />
        </div>
      );
    });
}

export default function HomePage() {
  return (
    <HomeContentProvider>
      <HomeLayout>
        <HomeSections />
      </HomeLayout>
    </HomeContentProvider>
  );
}
