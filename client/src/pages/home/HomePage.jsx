import HomeLayout from "../../components/home/HomeLayout";
import HomeHero from "../../components/home/HomeHero";
import HomeCategoryGrid from "../../components/home/HomeCategoryGrid";
import HomeArrivals from "../../components/home/HomeArrivals";
import HomePromoBanner from "../../components/home/HomePromoBanner";
import HomeProcess from "../../components/home/HomeProcess";
import HomeCollections from "../../components/home/HomeCollections";
import HomeAbout from "../../components/home/HomeAbout";
import HomeWhyUs from "../../components/home/HomeWhyUs";
import HomeLookbook from "../../components/home/HomeLookbook";
import HomeBespoke from "../../components/home/HomeBespoke";
import HomeTestimonials from "../../components/home/HomeTestimonials";
import HomeFAQ from "../../components/home/HomeFAQ";
import HomeShowroom from "../../components/home/HomeShowroom";
import HomeInstagram from "../../components/home/HomeInstagram";
import HomeJoinCTA from "../../components/home/HomeJoinCTA";

export default function HomePage() {
  return (
    <HomeLayout>
      <HomeHero />
      <HomeCategoryGrid />
      <HomeArrivals />
      <HomePromoBanner />
      <HomeProcess />
      <HomeCollections />
      <HomeAbout />
      <HomeWhyUs />
      <HomeLookbook />
      <HomeBespoke />
      <HomeTestimonials />
      <HomeFAQ />
      <HomeShowroom />
      <HomeInstagram />
      <HomeJoinCTA />
    </HomeLayout>
  );
}
