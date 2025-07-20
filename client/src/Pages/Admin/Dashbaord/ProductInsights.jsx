import React from "react";

const ProductInsights = ({topCategory}) => {
  const bestSelling = [
    { name: "A1 Jewellery embeded", rank: "#1", img: "/home/Related1.png" },
    {
      name: "A2 Jewellery embeded side on",
      rank: "#2",
      img: "/home/Related2.png",
    },
    {
      name: "A3 Jewellery embeded side on",
      rank: "#3",
      img: "/home/Related3.png",
    },
    {
      name: "A4 Jewellery embeded side on",
      rank: "#4",
      img: "/home/Related4.png",
    },
    {
      name: "A5 Jewellery embeded side on",
      rank: "#5",
      img: "/home/Related5.png",
    },
  ];

  const mostLiked = [
    {
      name: "A1 Jewellery embeded",
      tag: "Wishlisted",
      img: "/home/Related1.png",
    },
    {
      name: "A2 Jewellery embeded side on",
      tag: "Most Liked",
      img: "/home/Related2.png",
    },
    {
      name: "A3 Jewellery embeded side on",
      tag: "Wishlisted",
      img: "/home/Related3.png",
    },
    {
      name: "A4 Jewellery embeded side on",
      tag: "Most Liked",
      img: "/home/Related4.png",
    },
    {
      name: "A5 Jewellery embeded side on",
      tag: "Most Liked",
      img: "/home/Related5.png",
    },
  ];

  const topCategories = [
    { name: "Earrings", count: 230, img: "/home/Related1.png" },
    { name: "Necklace", count: 200, img: "/home/Related2.png" },
    { name: "Nose Pin", count: 180, img: "/home/Related3.png" },
    { name: "Bangles", count: 150, img: "/home/Related4.png" },
    { name: "Rings", count: 145, img: "/home/Related5.png" },
  ];


  return (
    <div className=" mt-8  flex flex-col md:flex-row gap-5 md:gap-10 justify-center items-start">
      {/* Best Selling Products */}
      <div className="bg-white px-4 py-2 pt-4 rounded-xl w-full md:w-1/3 shadow-md">
        <h2 className="text-lg md:text-2xl font-semibold mb-4 text-center">Best Selling Products</h2>
        {bestSelling.map((item, index) => (
          <div key={index} className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <img
                src={item.img}
                alt={item.name}
                loading="lazy"
                className="w-14 h-14  rounded-md"
              />
              <p className="text-[12px] max-w-sm md:text-sm font-semibold text-[#242424]">{item.name}</p>
            </div>
            <span className="bg-lightBlue text-nowrap text-[10px] md:text-xs font-semibold px-4 py-1 rounded-full text-gray-700">
              Rank:{" "}{item.rank}
            </span>
          </div>
        ))}
      </div>

      {/* Most Liked Type Product */}
      <div className="bg-white px-4 py-2 pt-4 rounded-xl w-full md:w-1/3 shadow-md">
        <h2 className="text-lg md:text-2xl font-semibold mb-4 text-center">Most Liked Type Product</h2>
        {mostLiked.map((item, index) => (
          <div key={index} className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <img
                src={item.img}
                loading="lazy"
                alt=""
                className="w-14 h-14 rounded-md object-cover"
              />
              <p className="text-[12px] max-w-md md:text-sm font-semibold text-[#242424]">{item.name}</p>
            </div>
            <span className="bg-lightBlue text-nowrap text-[10px] md:text-xs font-semibold px-4 py-1 rounded-full text-gray-700">
              {item.tag}
            </span>
          </div>
        ))}
      </div>

      {/* Top Categories */}
      <div className="bg-white px-4 py-2 pt-4 rounded-xl w-full md:w-1/3 shadow-md">
        <h2 className="text-lg md:text-2xl font-semibold mb-4 text-center">Top Categories</h2>
        {topCategories.map((cat, index) => (
          <div key={index} className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <img
                src={cat.img}
                loading="lazy"
                alt=""
                className="w-14 h-14 rounded-md object-cover"
              />
              <p className="text-[12px] max-w-md md:text-sm font-semibold text-[#242424]">{cat.name}</p>
            </div>
            <span className="bg-lightBlue text-nowrap text-[10px] md:text-xs font-semibold px-4 py-1 rounded-full text-gray-700">
              {cat.count} Purchased
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductInsights;
