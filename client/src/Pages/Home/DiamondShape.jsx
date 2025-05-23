import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const collections = [
  {
    title: "Round",
    image: "/home/Round.png",
    alt: "Diamond ring with blue stone",
    link: "/rings",
  },
  {
    title: "Oval",
    image: "/home/Oval.png",
    alt: "Diamond earrings",
    link: "/earrings",
  },
  {
    title: "Emerald",
    image: "/home/Emerald.png",
    alt: "Diamond necklace",
    link: "/necklaces",
  },
  {
    title: "Marquise",
    image: "/home/Marquise.png",
    alt: "Silver bracelet",
    link: "/bracelets",
  },
  {
    title: "Heart",
    image: "/home/Heart.png",
    alt: "Fashion jewellery ring",
    link: "/fashion-jewellery",
  },
  {
    title: "Pear",
    image: "/home/Pear.png",
    alt: "Men's jewellery earrings",
    link: "/mens-jewellery",
  },
  {
    title: "Round",
    image: "/home/Round.png",
    alt: "Diamond ring with blue stone",
    link: "/rings",
  },
  {
    title: "Oval",
    image: "/home/Oval.png",
    alt: "Diamond earrings",
    link: "/earrings",
  },
  {
    title: "Emerald",
    image: "/home/Emerald.png",
    alt: "Diamond necklace",
    link: "/necklaces",
  },
  {
    title: "Marquise",
    image: "/home/Marquise.png",
    alt: "Silver bracelet",
    link: "/bracelets",
  },
  {
    title: "Heart",
    image: "/home/Heart.png",
    alt: "Fashion jewellery ring",
    link: "/fashion-jewellery",
  },
  {
    title: "Pear",
    image: "/home/Pear.png",
    alt: "Men's jewellery earrings",
    link: "/mens-jewellery",
  },
];

const DiamondShape = React.memo(() => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(6); // Default for largest screens

  // Update items to show based on screen size
  useEffect(() => {
    const updateItemsToShow = () => {
      if (window.innerWidth < 640) {
        setItemsToShow(2); // Mobile
      } else if (window.innerWidth < 768) {
        setItemsToShow(3); // Tablet
      } else if (window.innerWidth < 1024) {
        setItemsToShow(4); // Small desktop
      } else {
        setItemsToShow(6); // Large desktop
      }
    };

    updateItemsToShow();
    window.addEventListener("resize", updateItemsToShow);
    return () => window.removeEventListener("resize", updateItemsToShow);
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex >= collections.length - itemsToShow ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex <= 0 ? collections.length - itemsToShow : prevIndex - 1
    );
  };

  // Calculate visible items
  const visibleItems = collections.slice(
    currentIndex,
    currentIndex + itemsToShow
  );

  return (
    <section className="py-5 sm:py-10 px-4 sm:px-6 lg:px-12 bg-white text-center relative">
      <h2 className="text-2xl sm:text-3xl font-normal mb-3">
        Shop by Diamond Shape
      </h2>
      <p className="text-black max-w-5xl text-sm sm:text-md font-normal mx-auto mb-8">
        Discover our latest curated pieces from timeless classics to bold
        statements, crafted to elevate every look.
      </p>

      <div className="relative overflow-hidden">
        <button
          onClick={prevSlide}
          className="absolute cursor-pointer left-0 top-1/2 -translate-y-1/2 z-10 brown text-white p-1 rounded-md shadow-md hover:bg-gray-100 transition-all"
          aria-label="Previous"
        >
          <FiChevronLeft size={20} />
        </button>

        <button
          onClick={nextSlide}
          className="absolute cursor-pointer right-0 top-1/2 -translate-y-1/2 z-10 brown text-white p-1 rounded-md shadow-md hover:bg-gray-100 transition-all"
          aria-label="Next"
        >
          <FiChevronRight size={20} />
        </button>

        <div className="flex transition-transform duration-300 ease-in-out">
          {visibleItems.map((item, index) => (
            <div
              key={index}
              className="flex-shrink-0 px-2"
              style={{ width: `${100 / itemsToShow}%` }}
            >
              <Link to={item.link}>
                <div className="bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-40 sm:h-48 md:h-56 object-contain"
                  />
                  <div className="bg-[#C68B73] text-white py-2 font-medium text-sm sm:text-base">
                    {item.title}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default DiamondShape;
