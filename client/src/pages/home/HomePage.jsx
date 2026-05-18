import HomeLayout from "../../components/home/HomeLayout";
import HeroSection from "../../components/home/HeroSection";
import CategoryMarquee from "../../components/home/CategoryMarquee";
import FeaturedCollection from "../../components/home/FeaturedCollection";
import RetailerValueProp from "../../components/home/RetailerValueProp";
import TrustSection from "../../components/home/TrustSection";

export default function HomePage() {
  return (
    <HomeLayout>
      <HeroSection />
      <CategoryMarquee />
      <FeaturedCollection />
      <RetailerValueProp />
      <TrustSection />
    </HomeLayout>
  );
}
