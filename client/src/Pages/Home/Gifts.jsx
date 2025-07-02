import React from "react";
import { Link } from "react-router-dom";

const gifts = [
  {
    title: "Anniversary Gifts",
    image: "/home/Gift1.png",
    alt: "Gold bracelet on silk",
    link: "/anniversary-gifts",
  },
  {
    title: "Wedding Gifts",
    image: "/home/Gift2.png",
    alt: "Hands exchanging rings",
    link: "/wedding-gifts",
  },
  {
    title: "Birthday Gifts",
    image: "/home/Gift3.png",
    alt: "Diamond ring on black background",
    link: "/birthday-gifts",
  },
  {
    title: "Valentine Day Gifts",
    image: "/home/Gift4.png",
    alt: "Ring on silk cloth",
    link: "/valentine-gifts",
  },
  {
    title: "Thanksgiving Day Gifts",
    image: "/home/Gift5.png",
    alt: "Diamond ring in hand",
    link: "/thanksgiving-gifts",
  },
];

const GiftsByOccasion = React.memo(() => {
  return (
    <section className="py-5 sm:py-10 px-4 sm:px-6 lg:px-12 bg-white ">
      <h2 className="text-xl sm:text-3xl md:text-2xl lg:text-3xl font-normal mb-2 sm:mb-8 md:mb-5 lg:mb-10 text-black text-center">
        Gifts By Occasion
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 ">
        <Link to={gifts[0].link} className="sm:col-span-2 group block">
          <div className="relative overflow-hidden shadow-md">
            <img
              src={gifts[0].image}
              alt={gifts[0].alt}
              className="w-full h-80 object-fill transform transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute bottom-0 w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
              {gifts[0].title}
            </div>
          </div>
        </Link>

        <Link to={gifts[1].link} className="sm:col-span-2 group">
          <div className="relative overflow-hidden shadow-md">
            <img
              src={gifts[1].image}
              alt={gifts[1].alt}
              className="w-full h-80 object-fill transform transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute bottom-0 w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
              {gifts[1].title}
            </div>
          </div>
        </Link>
      </div>
      <div className="flex sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 overflow-x-auto sm:overflow-x-visible scrollbarWidthNone gap-6 mt-6">
        {gifts.slice(2).map((item, index) => (
          <Link to={item.link} key={index} className="min-w-[280px] sm:min-w-full sm:col-span-1 group">
            <div className="relative overflow-hidden shadow-md">
              <img
                src={item.image}
                alt={item.alt}
                className="w-full h-80 object-fill transform transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute  bottom-0 w-full bg-black/50 text-white py-2 text-sm sm:text-base font-medium px-4">
                {item.title}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
});

export default GiftsByOccasion;
