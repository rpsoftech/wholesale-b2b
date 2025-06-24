import React from "react";
import { Link } from "react-router-dom";

const products = [
  {
    id: 1,
    image: "/home/Related1.png",
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    oldPrice: "₹15,000.00",
    newPrice: "₹12,000.00",
    link: "/product-detail/01",
  },
  {
    id: 2,
    image: "/home/Related2.png",
    title: "0.78 Ct Aurora Luxe Wedding Band Ring For Women",
    oldPrice: "₹17,000.00",
    newPrice: "₹16,000.00",
    link: "/product-detail/02",
  },
  {
    id: 3,
    image: "/home/Related3.png",
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    oldPrice: "₹22,000.00",
    newPrice: "₹20,000.00",
    link: "/product-detail/03",
  },
  {
    id: 4,
    image: "/home/Related4.png",
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    oldPrice: "₹15,000.00",
    newPrice: "₹12,000.00",
    link: "/product-detail/04",
  },
  {
    id: 5,
    image: "/home/Related5.png",
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    oldPrice: "₹15,000.00",
    newPrice: "₹12,000.00",
    link: "/product-detail/05",
  },
  {
    id: 6,
    image: "/home/Related1.png",
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    oldPrice: "₹15,000.00",
    newPrice: "₹12,000.00",
    link: "/product-detail/06",
  },
  {
    id: 7,
    image: "/home/Related2.png",
    title: "0.78 Ct Aurora Luxe Wedding Band Ring For Women",
    oldPrice: "₹17,000.00",
    newPrice: "₹16,000.00",
    link: "/product-detail/07",
  },
  {
    id: 8,
    image: "/home/Related3.png",
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    oldPrice: "₹22,000.00",
    newPrice: "₹20,000.00",
    link: "/product-detail/08",
  },
];

const RelatedSuggestions = React.memo(() => {
  return (
    <div className="px-0 py-8 relative">
      <h2 className="text-xl sm:text-2xl font-medium mb-3 sm:mb-6 text-black">
        Related Suggestions
      </h2>

      <div className="relative overflow-hidden">
        <div className="flex  overflow-x-auto scrollbarWidthNone scrollbar-hide space-x-4 py-2 w-full">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex-shrink-0 w-[80vw] sm:w-[30vw] md:w-[20vw] lg:w-[15vw]"
            >
              <Link to={product.link}>
                <div className="bg-white">
                  <img
                    src={product.image}
                    alt={product.title}
                    loading="lazy"
                    className="w-full h-48 object-fill border"
                  />
                  <h3 className="mt-2 text-xs md:text-sm xl:text-base font-normal h-16 leading-snug text-gray-700 text-wrap">
                    {product.title}
                  </h3>
                  <div className="mt-2 font-normal">
                    <span className="line-through text-xs md:text-md xl:text-lg text-gray">
                      {product.oldPrice}
                    </span>
                    <span className="ml-2 text-xs md:text-md xl:text-lg text-black">
                      {product.newPrice}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default RelatedSuggestions;
