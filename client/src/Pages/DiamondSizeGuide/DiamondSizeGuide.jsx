import React, { useEffect } from "react";
import SEOProvider from "../../components/common/SEOProvider/SEOProvider";

const DiamondSizeGuide = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <SEOProvider
        title="Diamond Size Guide & Measurement Chart | Jupi Diamonds"
        description="Understand diamond sizes with our comprehensive guide. Compare carat weight to millimeter dimensions for different diamond shapes."
        keywords={[
          "diamond size chart",
          "diamond carat size",
          "diamond dimensions",
          "mm to carat conversion",
          "diamond size comparison",
          "diamond visual size",
        ]}
        url={window.location.href}
      />
      <div className="max-w-7xl mx-auto px-6 sm:px-4 md:px-8 lg:px-10 xl:px-6 py-6 sm:py-12 text-[#27282C] bg-white">
        <h1 className="text-center text-lg font-semibold mb-5 sm:mb-10">
          Diamond Size Guide
        </h1>

        <section className="mb-10">
          <h2 className="text-xs md:text-sm font-medium mb-3 sm:mb-4">
            Diamond size, often confused with carat weight, is more accurately
            represented by its dimensions (length and width in millimetres).
            While carat weight indicates how much a diamond weighs (1 carat =
            0.2 grams), the visual size of a diamond can varies based on its
            shape and cut. Understanding both carat weight and dimensions is
            crucial for making informed decisions when selecting a diamond.{" "}
          </h2>

          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-2">Carat vs Size:</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>
                <strong>Carat:</strong> : Refers to the weight of the diamond,
                not its physical size.
              </li>
              <li>
                <strong>Dimensions (MM):</strong> Represent the length and width
                of the diamond, providing a better indication of its visual
                size.
              </li>
            </ul>
          </div>

          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-2">Diamond Size Charts:</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>
                <strong>MM to Carat Conversion:</strong> Diamond size charts
                typically correlate millimetre (MM) measurements with carat
                weight for different diamond shapes.
              </li>
              <li>
                <strong>Example:</strong> A 6.5mm round diamond is approximately
                1 carat, while a 7.3mm round diamond is roughly 1.5 carats.
              </li>
              <li>
                <strong>Shape Variations:</strong> Diamond shapes (round, oval,
                etc.) have varying MM to carat ratios. For instance, an oval
                diamond of the same carat weight as a round diamond will appear
                larger due to its elongated shape.
              </li>
            </ul>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-sm font-semibold sm:text-md mb-4 md:mb-6">
            Different Diamond Sizes as they appear on body
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            {[
              {
                name: "Round Brilliant",
                src: "/home/Round_Brilliant.png",
                alt: "Round diamond sizes",
              },
              {
                name: "Emerald",
                src: "/home/Emerald_Diamond.png",
                alt: "Emerald diamond sizes",
              },
              {
                name: "Oval",
                src: "/home/Oval_Diamond.png",
                alt: "Oval diamond sizes",
              },
              {
                name: "Princess",
                src: "/home/Princess_Diamond.png",
                alt: "Princess diamond sizes",
              },
            ].map((diamond) => (
              <div
                key={diamond.name}
                className="text-center bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <h3 className="font-medium mb-3 text-gray-800">
                  {diamond.name}
                </h3>
                <div className="aspect-w-1 aspect-h-1 w-full max-w-xs mx-auto">
                  <img
                    src={diamond.src}
                    alt={diamond.alt}
                    className="object-contain w-full h-full"
                    loading="lazy"
                    width={400}
                    height={400}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-sm font-semibold sm:text-lg text-center ">
            Complete Diamond Carat Size Chart
          </h2>
          <div className="overflow-x-auto bg-white sm:px-4 rounded-lg shadow-sm">
            <div className="min-w-[600px] md:min-w-0">
              <img
                src="/home/Complete-diamond-carat-size.png"
                alt="Complete diamond carat size chart"
                className="w-full h-auto max-w-5xl mx-auto"
                loading="lazy"
                width={1200}
                height={800}
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default DiamondSizeGuide;
