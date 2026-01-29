import React, { memo } from "react";

const FeaturesSection = memo(() => {
  return (
    <section
      className="w-full  py-8 bg-white 2xl:container mx-auto"
      aria-label="Key Features"
    >
      <div className="max-w-6xl xl:max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/international-delivery.webp"
            alt="Worldwide Shipping icon - Free international delivery"
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            className="w-10 h-10"
          />
          <div className=" text-xs sm:text-md text-left space-y-1">
            <h2 className="sm:text-md font-normal">Worldwide Free Shipping</h2>
            <p className="sm:text-xs text-gray-600">
              For all orders over US $500
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/cashback.webp"
            alt="Money Back Guarantee icon - 30-day return policy"
            width="44"
            height="44"
            loading="lazy"
            decoding="async"
            className="w-11 h-11"
          />
          <div className="text-xs sm:text-md text-left space-y-1">
            <h2 className="sm:text-md font-normal">Money Back Guarantee</h2>
            <p className="sm:text-xs text-gray-600">
              Experience worry-free commitment with our 30-day return policy,
              ensuring your complete satisfaction.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/necklace.webp"
            alt="Authentic Diamond Jewelry icon - IGI/SGL and BIS certified"
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            className="w-10 h-10"
          />
          <div className=" text-xs sm:text-md text-left space-y-1">
            <h2 className="sm:text-md font-normal">
              Authentic Diamond Jewelry
            </h2>
            <p className="sm:text-xs text-gray-600">
              IGI/SGL Certified Diamonds And BIS Hallmark Certified Gold
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <img
            src="/home/exchange.webp"
            alt="Lifetime Returns and Exchange Policy icon - Gold and diamond value guarantee"
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            className="w-10 h-10"
          />
          <div className="text-xs sm:text-md text-left space-y-1">
            <h2 className="sm:text-md font-normal">
              Lifetime Returns and Exchange Policy
            </h2>
            <p className="sm:text-xs text-gray-600">
              100% on Gold and 80% on Diamond current market value
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

export default FeaturesSection;
