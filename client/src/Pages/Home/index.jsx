import React from "react";
import Banner from "./Banner";
import FeaturesSection from "./FeaturesSection";
import TrendingCollection from "./TrendingCollection";
import DiamondShape from "./DiamondShape";
import Caret from "./Caret";
import RingStyle from "./RingStyle";
import MensCollection from "./MensCollection";
import GiftsByOccasion from "./Gifts";
import DailyWear from "./DailyWear";
import TestimonialCarousel from "./TestimonialCarousel";
import SEOProvider from "../../components/common/SEOProvider/SEOProvider";

const Home = React.memo(() => {
  return (
    <div className="">
      <SEOProvider
        title="Jupi Diamonds Store | Exquisite Collections for Every Occasion"
        description="Discover our premium collection of jewelry including diamond rings, gold necklaces, and more. Handcrafted pieces for weddings, engagements, and daily wear."
        keywords={[
          "luxury jewelry",
          "diamond rings",
          "gold necklaces",
          "wedding jewelry",
          "engagement rings",
          "handcrafted jewelry",
          "premium jewelry collection",
        ]}
        image="/jupi-logo.webp"
        url={window.location.href}
      />
      <Banner />
      <FeaturesSection />
      <TrendingCollection />
      <DiamondShape />
      <RingStyle />
      <Caret />
      <MensCollection />
      <GiftsByOccasion />
      <DailyWear />
      <TestimonialCarousel />
    </div>
  );
});

export default Home;
