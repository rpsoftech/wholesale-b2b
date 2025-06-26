import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

const FeaturesSection = React.memo(() => {
  const featuresRef = useRef(null);

  useEffect(() => {
    const features = featuresRef.current?.children;
    if (!features) return;

    gsap.set(features, { autoAlpha: 0, y: 20 });

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: featuresRef.current,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });

    tl.to(features, {
      autoAlpha: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.15,
    });
  }, []);

  return (
    <div className="w-full border-t border-blue-400 py-8 bg-white">
      <div
        ref={featuresRef}
        className="max-w-6xl xl:max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center"
      >
        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/worldwide-shipping.svg"
            alt="Worldwide Shipping"
            className="w-10 h-10"
            loading="lazy"
          />
          <div className="text-center text-xs sm:text-md sm:text-left space-y-1">
            <h3 className="sm:text-md font-normal">Worldwide Shipping</h3>
            <p className="sm:text-xs text-gray-600">
              For All Orders Over US $500
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/cashback.svg"
            alt="Money Back Guarantee"
            className="w-10 h-10"
            loading="lazy"
          />
          <div className="text-center text-xs sm:text-md sm:text-left space-y-1">
            <h3 className="sm:text-md font-normal">Money Back Guarantee</h3>
            <p className="sm:text-xs text-gray-600">
              Experience Worry-Free Commitment With Our 30-Day Return Policy,
              Ensuring Your Complete Satisfaction.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/diamond.svg"
            alt="Authentic Diamond Jewelry"
            className="w-10 h-10"
            loading="lazy"
          />
          <div className="text-center text-xs sm:text-md sm:text-left space-y-1">
            <h3 className="sm:text-md font-normal">
              Authentic Diamond Jewelry
            </h3>
            <p className="sm:text-xs text-gray-600">
              GIA/IGI/SGL Certified Diamonds And BIS Hallmark Certified Gold
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/lowest-price.svg"
            alt="Lowest Price Promise"
            className="w-10 h-10"
            loading="lazy"
          />
          <div className="text-center text-xs sm:text-md sm:text-left space-y-1">
            <h3 className="sm:text-md font-normal">Lowest Price Promise</h3>
            <p className="sm:text-xs text-gray-600">
              Unbeatable Prices On Stunning Diamond Jewelry.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default FeaturesSection;
