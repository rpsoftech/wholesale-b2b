import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const TrendingCollections = React.memo(({ products }) => {
  if (!products || products.length === 0) {
    return null;
  }

  const navigationPrevRef = useRef(null);
  const navigationNextRef = useRef(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const swiperRef = useRef(null);

  const handleSlideChange = (swiper) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  };

  useEffect(() => {
    if (
      swiperRef.current &&
      navigationPrevRef.current &&
      navigationNextRef.current
    ) {
      swiperRef.current.params.navigation.prevEl = navigationPrevRef.current;
      swiperRef.current.params.navigation.nextEl = navigationNextRef.current;
      swiperRef.current.navigation.init();
      swiperRef.current.navigation.update();
    }
  }, []);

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
      <h2 className="text-xl sm:text-3xl md:text-2xl lg:text-3xl font-normal mb-2 sm:mb-4 md:mb-2 lg:mb-3">
        Trending Collections
      </h2>
      <p className="text-black max-w-5xl text-[11px] sm:text-sm md:text-sm md:max-w-xl lg:max-w-full lg:text-base font-normal mx-auto mb-6 sm:mb-8  md:mb-4 lg:mb-8 px-4 sm:px-0">
        Discover our latest curated pieces from timeless classics to bold
        statements, crafted to elevate every look.
      </p>

      {/* <div className="flex md:grid grid-cols-2 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-6 xl:grid-cols-6 gap-4 overflow-x-auto md:overflow-x-visible scrollbarWidthNone pb-4 md:pb-0">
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
      </div> */}

      <div className="relative">
        <Swiper
          modules={[Navigation]}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={handleSlideChange}
          spaceBetween={16}
          slidesPerView={2}
          breakpoints={{
            640: {
              slidesPerView: 3,
            },
            768: {
              slidesPerView: 5,
            },
            1024: {
              slidesPerView: 6,
            },
          }}
          className="px-2"
        >
          {products.map((item, index) => (
            <SwiperSlide key={index}>
              <Link
                to={generateShopAllUrl({ collectionSlug: item.collectionSlug })}
                key={index}
                className="min-w-[170px] md:min-w-0 group effect"
              >
                <div className="bg-white shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md shine-wrapper">
                  <div className="relative pt-[100%] overflow-hidden">
                    <img
                      src={item.thumbnailImage}
                      alt={`${item.name} - ${item.gender}`}
                      loading="lazy"
                      className="absolute top-0 left-0 w-full h-full object-fill transition-transform duration-300 "
                    />
                  </div>
                  <div className="brown text-white py-2 font-medium text-xs sm:text-base md:text-[8px] lg:text-[12px] xl:text-base transition-colors duration-300 group-hover:bg-brown-dark">
                    {item.name}
                  </div>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          ref={navigationPrevRef}
          className={`absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 z-10 brown text-white p-1 rounded-md shadow-md hover:bg-gray-100 transition-all ${
            isBeginning ? "opacity-0 cursor-not-allowed" : ""
          }`}
          aria-label="Previous"
        >
          <FiChevronLeft size={20} />
        </button>

        <button
          ref={navigationNextRef}
          className={`absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 z-10 brown text-white p-1 rounded-md shadow-md hover:bg-gray-100 transition-all ${
            isEnd ? "opacity-0 cursor-not-allowed" : ""
          }`}
          aria-label="Next"
        >
          <FiChevronRight size={20} />
        </button>
      </div>
    </section>
  );
});

export default TrendingCollections;
