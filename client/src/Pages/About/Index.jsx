import React, { useEffect } from "react";
import AboutBanner from "./AboutBanner";
import SEOProvider from "../../components/common/SEOProvider/SEOProvider";

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main>
      <SEOProvider
        title="About Jupi Diamonds | Crafting Timeless Elegance"
        description="Discover the story behind Jupi Diamonds Jewelry - our commitment to exquisite craftsmanship, sustainable practices, and creating personalized fine jewelry that tells your unique story."
        keywords={[
          "about Jupi Diamonds",
          "jewelry craftsmanship",
          "custom jewelry design",
          "sustainable jewelry",
          "fine jewelry makers",
          "jewelry brand story",
          "handcrafted jewelry",
        ]}
        url={window.location.href}
      />
      <AboutBanner />

      <section className="w-full bg-white py-6 md:py-12 px-4 sm:px-10 lg:px-16 2xl:container mx-auto">
        <div className=" mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-4 sm:gap-8 mb-8 sm:mb-16">
          <div className="lg:w-1/2 text-center md:text-left">
            <p className="text-gray-800  text-sm sm:text-base text-left  sm:text-pretty md:text-base xl:text-lg leading-relaxed pb-4">
              At Jupi Diamonds, we believe in the magic of beauty and the power
              of personalization. Our curated collection features dazzling
              engagement rings, graceful necklaces, contemporary styles, and
              bespoke creations. Every piece is thoughtfully designed to reflect
              individuality, sophistication, and charm.
            </p>
            <p className="text-gray-800  text-sm sm:text-base  text-left  sm:text-pretty md:text-base xl:text-lg leading-relaxed">
              Driven by a commitment to excellence, sustainability, and your
              satisfaction, we source only the finest materials and collaborate
              with skilled artisans to bring your vision to life.
            </p>
          </div>

          <div className="lg:w-1/2 flex justify-center">
            <div className=" relative overflow-hidden">
              <img
                src="/home/Rectangle.webp"
                alt="Diamond Ring"
                loading="lazy"
                aria-label="Diamond Ring"
                className="w-full h-full object-cover aspect-square hover:scale-110 transition-all duration-300 ease-in-out"
              />
            </div>
          </div>
        </div>

        <div className=" mx-auto flex flex-col-reverse lg:flex-row-reverse items-center justify-between gap-4 sm:gap-8">
          <div className="lg:w-1/2 text-center md:text-left">
            <p className="text-gray-800 text-sm sm:text-base md:text-base xl:text-lg text-left sm:text-pretty leading-relaxed">
              Whether you're searching for a heartfelt gift, a symbol of love,
              or a personal heirloom, we’re here to help you create memories
              that sparkle. Discover the endless allure of Jupi Diamonds.
            </p>
          </div>

          <div className="lg:w-1/2 flex justify-center">
            <div className=" relative overflow-hidden">
              <img
                src="/home/Subtract.webp"
                alt="Diamond Ring"
                loading="lazy"
                aria-label="Diamond Ring"
                className="w-full h-full object-cover aspect-square hover:scale-110 transition-all duration-300 ease-in-out"
              />
            </div>
          </div>
        </div>

        <p className="text-sm text-center mt-8 sm:mt-16 md:text-base xl:text-lg font-medium text-gray-800  leading-relaxed max-w-5xl mx-auto px-4">
          Let us be part of your journey—crafting timeless treasures that shine
          across generations. Your story deserves brilliance.
        </p>
      </section>
    </main>
  );
};

export default About;
