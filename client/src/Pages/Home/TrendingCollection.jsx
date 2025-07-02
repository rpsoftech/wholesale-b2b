import React from "react";
import { Link } from "react-router-dom";

const TrendingCollections = React.memo(({ products }) => {
  if (!products || products.length === 0) {
    return null;
  }

  const generateShopAllUrl = (params) => {
    const baseUrl = "/shop-all";
    const queryParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        queryParams.set(key, value);
      }
    });

    return queryParams.toString()
      ? `${baseUrl}?${queryParams.toString()}`
      : baseUrl;
  };

  return (
    <section className="py-5 sm:py-10 px-4 sm:px-6 lg:px-12 bg-[#FAF8F8] text-center">
      <h2 className="text-xl sm:text-3xl md:text-2xl lg:text-3xl font-normal mb-2 sm:mb-4 md:mb-2 lg:mb-3" >
        Trending Collections
      </h2>
      <p className="text-black max-w-5xl text-[11px] sm:text-sm md:text-sm md:max-w-xl lg:max-w-full lg:text-base font-normal mx-auto mb-6 sm:mb-8  md:mb-4 lg:mb-8 px-4 sm:px-0">
        Discover our latest curated pieces from timeless classics to bold
        statements, crafted to elevate every look.
      </p>

      <div className="flex md:grid grid-cols-2 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-6 xl:grid-cols-6 gap-4 overflow-x-auto md:overflow-x-visible scrollbarWidthNone pb-4 md:pb-0">
        {products.map((item, index) => (
          <Link
            to={generateShopAllUrl({ collection: item.collectionSlug })}
            key={index}
            className="min-w-[170px] md:min-w-0 group"
          >
            <div className="bg-white shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md hover:-translate-y-1">
              <div className="relative pt-[100%]">
                <img
                  src={item.thumbnailImage}
                  alt={`${item.name} - ${item.gender}`}
                  loading="lazy"
                  className="absolute top-0 left-0 w-full h-full object-fill transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="brown text-white py-2 font-medium text-xs sm:text-base md:text-[8px] lg:text-[12px] xl:text-base transition-colors duration-300 group-hover:bg-brown-dark">
                {item.name}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
});

export default TrendingCollections;
