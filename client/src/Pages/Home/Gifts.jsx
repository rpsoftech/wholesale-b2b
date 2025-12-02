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
    
      <div className="relative mt-2 ">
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
          slidesPerView={1.4}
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
                    className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 768px) 100vw, 400px"
                    height={400}
                    width={400}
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
