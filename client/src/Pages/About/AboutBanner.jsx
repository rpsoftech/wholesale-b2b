import React from "react";
import { useTypewriter, Cursor } from "react-simple-typewriter";

const AboutBanner = () => {
  const [typeEffect] = useTypewriter({
    words: [
      "Jupi Diamonds — where timeless elegance meets masterful craftsmanship.",
      "Jupi Diamonds — where timeless elegance meets masterful craftsmanship.",
      "Jupi Diamonds — where timeless elegance meets masterful craftsmanship.",
    ],
    loop: {},
    typeSpeed: 100,
    delaySpeed: 80,
  });

  return (
    <div>
      <section className="text-center py-6 md:py-10 2xl:container mx-auto">
        <h2 className="text-2xl md:text-3xl font-medium mb-2 md:mb-3">
          About Us
        </h2>
        <p className="text-sm md:text-base font-medium text-black mb-1 sm:mb-4 px-4 md:px-0 md:mb-2 leading-snug">
          Unveiling Love's Brilliance: Elevating Unforgettable Moments With Our
          Finest Diamonds
        </p>
        <div className="py-4 md:py-4 xl:py-6">
          <img
            src="/home/AbBanner.webp"
            alt="Diamonds"
            loading="lazy"
            className="mx-auto h-[200px] sm:h-[350px] md:h-[400px]  xl:h-[500px] object-cover aspect-video w-full max-w-full shadow-md"
          />
        </div>
        <p className="text-sm md:text-base xl:text-lg text-pretty font-medium text-black px-4 md:px-6 leading-relaxed  max-w-7xl mx-auto pb-2 sm:pb-1">
          Welcome to {typeEffect}
        </p>
        <p className="text-sm md:text-base xl:text-lg text-pretty font-medium text-black px-4 md:px-6 leading-relaxed  max-w-7xl mx-auto">
          We are more than a jewelry brand, we are storytellers, shaping
          exquisite pieces that celebrate life’s most treasured moments.
        </p>
      </section>
    </div>
  );
};

export default AboutBanner;
