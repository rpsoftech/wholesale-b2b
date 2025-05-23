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

const Home = React.memo(() => {
  return (
    <div className="">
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
