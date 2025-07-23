import React from "react";
import { Skeleton } from "../../../components/ui/skeleton";
import { FaHeart } from "react-icons/fa";

const ProductInsights = ({ topCategory, mostWishlistedProducts, loading }) => {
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

  // Loading skeleton for product items
  const renderLoadingItems = (count) => {
    return Array(count)
      .fill(0)
      .map((_, index) => (
        <div key={index} className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4 w-full">
            <Skeleton circle width={56} height={56} />
            <div className="flex-1">
              <Skeleton width="80%" height={16} />
              <Skeleton width="60%" height={12} className="mt-1" />
            </div>
          </div>
          <Skeleton width={60} height={24} />
        </div>
      ));
  };

  return (
    <div className="mt-8 flex flex-col xl:flex-row gap-5 md:gap-6 lg:gap-8 justify-center items-start">
      {/* Best Selling Products */}
      <div className="bg-white xl:h-[420px] px-4 py-4 rounded-xl w-full  xl:w-1/3 shadow-md hover:shadow-lg transition-shadow duration-300">
        <h2 className="text-lg md:text-xl lg:text-2xl font-semibold mb-2 text-center">
          Best Selling Products
        </h2>
        {loading ? (
          renderLoadingItems(5)
        ) : (
          bestSelling.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between mb-2 hover:bg-gray-50 p-2 rounded transition-colors duration-200"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.img}
                  alt={item.name}
                  loading="lazy"
                  className="w-12 h-12  rounded-md object-cover"
                />
                <p className="text-xs md:text-sm  font-medium text-gray-800 line-clamp-2">
                  {item.name}
                </p>
              </div>
              <span className="bg-blue-50 text-nowrap text-xs  font-medium px-3 py-1 rounded-full text-blue-700">
                Rank: {item.rank}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Most Liked Type Product */}
      <div className="bg-white xl:h-[420px] px-2 sm:px-4 py-2 sm:py-4 rounded-xl w-full  xl:w-1/3 shadow-md hover:shadow-lg transition-shadow duration-300">
        <h2 className="text-lg md:text-xl lg:text-2xl font-semibold mb-2 text-center">
          Most Liked Products
        </h2>
        {loading ? (
          renderLoadingItems(5)
        ) : mostWishlistedProducts?.length > 0 ? (
          mostWishlistedProducts.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between mb-2 hover:bg-gray-50 p-2 rounded transition-colors duration-200"
            >
              <div className="flex items-center gap-4">
                {item.image ? (
                  item.image.endsWith(".mp4") ? (
                    <video
                      className="w-12 h-12  rounded-md object-cover"
                      autoPlay
                      loop
                      muted
                      playsInline
                    >
                      <source src={item.image} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={item.image}
                      loading="lazy"
                      alt={item.title}
                      className="w-12 h-12  rounded-md object-cover"
                    />
                  )
                ) : (
                  <div className="w-12 h-12  rounded-md bg-gray-100 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
                <p className="text-xs md:text-sm  font-semibold text-gray-800 line-clamp-2">
                  {item.title}
                </p>
              </div>
              <span className="bg-pink-100 flex flex-row items-center gap-1 text-nowrap text-xs md:text-sm font-medium px-3 py-1 rounded-full text-pink-700">
                <FaHeart /> {item.wishlistCount}
              </span>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            No wishlisted products found
          </div>
        )}
      </div>

      {/* Top Categories */}
      <div className="bg-white xl:h-[420px] px-2 sm:px-4 py-2 sm:py-4 rounded-xl w-full  xl:w-1/3 shadow-md hover:shadow-lg transition-shadow duration-300">
        <h2 className="text-lg md:text-xl lg:text-2xl font-semibold mb-2 text-center">
          Top Categories
        </h2>
        {loading ? (
          renderLoadingItems(5)
        ) : topCategory?.length > 0 ? (
          topCategory.map((cat, index) => (
            <div
              key={index}
              className="flex items-center justify-between mb-2 hover:bg-gray-50 p-2 rounded transition-colors duration-200"
            >
              <div className="flex items-center gap-4">
                <img
                  src={cat.imageUrl}
                  loading="lazy"
                  alt={cat.name}
                  className="w-12 h-12  rounded-md object-cover"
                />
                <p className="text-xs md:text-sm  font-semibold text-gray-800 line-clamp-2">
                  {cat.name}
                </p>
              </div>
              <span className="bg-green-50 text-nowrap text-xs  font-medium px-3 py-1 rounded-full text-green-700">
                {cat.count} Purchased
              </span>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            No category data available
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductInsights;