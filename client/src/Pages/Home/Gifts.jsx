import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const GiftsByOccasion = React.memo(({ occasions }) => {
  if (!occasions || occasions.length === 0) {
    return null;
  }

  const navigationPrevRef = useRef(null);
  const navigationNextRef = useRef(null);

  const navigationDeskPrevRef = useRef(null);
  const navigationDeskNextRef = useRef(null);

  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const swiperRef = useRef(null);
  const swiperDesktopRef = useRef(null);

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

  useEffect(() => {
    if (
      swiperDesktopRef.current &&
      navigationDeskPrevRef.current &&
      navigationDeskNextRef.current
    ) {
      swiperDesktopRef.current.params.navigation.prevEl =
        navigationDeskPrevRef.current;
      swiperDesktopRef.current.params.navigation.nextEl =
        navigationDeskNextRef.current;
      swiperDesktopRef.current.navigation.init();
      swiperDesktopRef.current.navigation.update();
    }
  }, []);

  const generateShopAllUrl = (occasionSlug, isGift) => {
    const baseUrl = "/shop-all";
    const queryParams = new URLSearchParams();

    if (occasionSlug) {
      queryParams.set("occasionSlug", occasionSlug);
    }

    if (isGift) {
      queryParams.set("isGift", isGift);
    }

    return queryParams.toString()
      ? `${baseUrl}?${queryParams.toString()}`
      : baseUrl;
  };

  return (
    <section className="py-5 sm:py-10 px-4 sm:px-6 lg:px-12 bg-white 2xl:container mx-auto ">
      <h2 className="text-xl sm:text-3xl md:text-2xl lg:text-3xl font-normal mb-2 sm:mb-8 md:mb-5 lg:mb-5 text-black text-center">
        Gifts By Occasion
      </h2>
      <div className="hidden sm:grid  grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 ">
        <Link
          to={generateShopAllUrl(occasions[0].occasionSlug, true)}
          className="sm:col-span-2 group block"
        >
          <div className="jewelry-card relative overflow-hidden shadow-md aspect-auto">
            <img
              src={occasions[0].imageUrl}
              alt={occasions[0].name}
              className="w-full h-80 object-fill transform transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute bottom-0 tracking-wide w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
              {occasions[0].name} GIFTS
            </div>
          </div>
        </Link>

        <Link
          to={generateShopAllUrl(occasions[1].occasionSlug, true)}
          className="sm:col-span-2 group"
        >
          <div className="jewelry-card relative overflow-hidden shadow-md aspect-auto">
            <img
              src={occasions[1].imageUrl}
              alt={occasions[1].name}
              className="w-full h-80 object-fill transform transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute bottom-0 tracking-wide w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
              {occasions[1].name} GIFTS
            </div>
          </div>
        </Link>
      </div>

      <div className="relative mt-6 hidden sm:block">
        <Swiper
          modules={[Navigation]}
          onSwiper={(swiper) => (swiperDesktopRef.current = swiper)}
          onSlideChange={handleSlideChange}
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            640: {
              slidesPerView: 1,
            },
            768: {
              slidesPerView: 2,
            },
            1024: {
              slidesPerView: 4,
            },
          }}
          className="px-2"
        >
          {occasions.slice(2).map((item, index) => (
            <SwiperSlide key={index}>
              <Link
                to={generateShopAllUrl(item.occasionSlug, true)}
                key={index}
                className=" group"
              >
                <div className="jewelry-card relative overflow-hidden shadow-md  aspect-square">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-fill transform transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute  bottom-0 w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
                    {item.name} GIFTS
                  </div>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          ref={navigationDeskPrevRef}
          className={`absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 z-10 brown text-white p-1 rounded-md shadow-md hover:bg-gray-100 transition-all ${
            isBeginning ? "opacity-0 cursor-not-allowed" : ""
          }`}
          aria-label="Previous"
        >
          <FiChevronLeft size={20} />
        </button>

        <button
          ref={navigationDeskNextRef}
          className={`absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 z-10 brown text-white p-1 rounded-md shadow-md hover:bg-gray-100 transition-all ${
            isEnd ? "opacity-0 cursor-not-allowed" : ""
          }`}
          aria-label="Next"
        >
          <FiChevronRight size={20} />
        </button>
      </div>

      {/* FOR MOBILE */}
      <div className="relative mt-2 block sm:hidden">
        <Swiper
          modules={[Navigation, Autoplay]}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={handleSlideChange}
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            640: {
              slidesPerView: 1,
            },
            768: {
              slidesPerView: 2,
            },
            1024: {
              slidesPerView: 4,
            },
          }}
          className="px-2"
        >
          {occasions.map((item, index) => (
            <SwiperSlide key={index}>
              <Link
                to={generateShopAllUrl(item.occasionSlug, true)}
                key={index}
                className=" group"
              >
                <div className="jewelry-card relative overflow-hidden shadow-md  aspect-square">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-fill transform transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute  bottom-0 w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
                    {item.name} GIFTS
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

export default GiftsByOccasion;
