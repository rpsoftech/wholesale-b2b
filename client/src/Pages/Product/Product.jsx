import React, { useState } from "react";
import { FaAngleRight, FaFilter, FaRegHeart } from "react-icons/fa6";
import { FiSearch } from "react-icons/fi";
import { Link } from "react-router-dom";
import { HiOutlineChevronUp } from "react-icons/hi";
import { HiOutlineChevronDown } from "react-icons/hi";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
// import required modules
import { Pagination, Navigation } from "swiper/modules";
import MobileFilterDrawer from "./MobileFilterDrawer";

const products = [
  {
    id: 1,
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    price: 12000,
    oldPrice: 15000,
    image: ["/home/Related1.png", "/home/Related2.png", "/home/Related3.png"],
    link: "/product/1",
  },
  {
    id: 2,
    title: "0.78 Ct Aurora Luxe Wedding Band Ring For Women",
    price: 16000,
    oldPrice: 17000,
    image: ["/home/Related2.png", "/home/Related2.png", "/home/Related3.png"],
    link: "/product/2",
  },
  {
    id: 3,
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    price: 20000,
    oldPrice: 22000,
    image: ["/home/Related3.png", "/home/Related1.png", "/home/Related4.png"],
    link: "/product/3",
  },
  {
    id: 4,
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    price: 12000,
    oldPrice: 15000,
    image: ["/home/Related4.png", "/home/Related2.png", "/home/Related4.png"],
    link: "/product/4",
  },
  {
    id: 5,
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    price: 12000,
    oldPrice: 15000,
    image: ["/home/Related5.png", "/home/Related2.png", "/home/Related3.png"],
    link: "/product/5",
  },
  {
    id: 6,
    title: "0.78 Ct Aurora Luxe Wedding Band Ring For Women",
    price: 16000,
    oldPrice: 17000,
    image: ["/home/Related2.png", "/home/Related2.png", "/home/Related3.png"],
    link: "/product/6",
  },
  {
    id: 7,
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    price: 20000,
    oldPrice: 22000,
    image: ["/home/Related1.png", "/home/Related2.png", "/home/Related3.png"],
    link: "/product/7",
  },
  {
    id: 8,
    title:
      "0.61 Ct Knotted Criss Cross Ring With Pear | Best Anniversary Gift For Women",
    price: 12000,
    oldPrice: 15000,
    image: ["/home/Related4.png", "/home/Related2.png", "/home/Related3.png"],
    link: "/product/8",
  },
];

const filters = [
  {
    title: "SHOP BY JEWELLERY TYPE",
    options: [
      { label: "Rings", count: 24 },
      { label: "Pendants", count: 1 },
      { label: "Earrings", count: 10 },
      { label: "Necklace", count: 2 },
      { label: "Bracelets", count: 0 },
      { label: "Mangalsutra", count: 7 },
      { label: "Others", count: 7 },
    ],
  },
  {
    title: "SHOP BY STYLE",
    options: [
      { label: "Solitaire", count: 24 },
      { label: "Halo", count: 1 },
      { label: "Vintage", count: 10 },
      { label: "Eternity", count: 2 },
      { label: "Side Stone", count: 10 },
      { label: "Three Stone", count: 7 },
    ],
  },
  {
    title: "SHOP BY SHAPE",
    options: [
      { label: "Round", count: 24 },
      { label: "Cushion", count: 1 },
      { label: "Emerald", count: 10 },
      { label: "Marquise", count: 2 },
      { label: "Heart", count: 2 },
      { label: "Oval", count: 10 },
      { label: "Pear", count: 7 },
      { label: "Princess", count: 5 },
      { label: "Radian", count: 6 },
    ],
  },
  {
    title: "SHOP BY GOLD COLOR",
    options: [
      { label: "White Gold", count: 24 },
      { label: "Yellow Gold", count: 9 },
      { label: "Rose Gold", count: 9 },
    ],
  },
  {
    title: "SHOP BY CARAT WT.",
    options: [
      { label: "Below 1 Carat", count: 24 },
      { label: "1-2 Carat", count: 1 },
      { label: "2-3 Carat", count: 10 },
      { label: "3-4 Carat", count: 2 },
      { label: "4-5 Carat", count: 10 },
      { label: "Plus 5 Carat", count: 7 },
    ],
  },
];

const filtersTwo = [
  {
    title: "SHOP BY DIAMOND COLOR",
    options: [
      { label: "Blue", count: 24 },
      { label: "Pink", count: 1 },
      { label: "Yellow", count: 10 },
      { label: "Green", count: 2 },
      { label: "Red", count: 10 },
      { label: "Orange", count: 7 },
      { label: "White", count: 7 },
    ],
  },
];

const product = React.memo(() => {
  const [search, setSearch] = useState("");
  const [showCount, setShowCount] = useState(16);
  const [sort, setSort] = useState("A-Z");
  const [openSections, setOpenSections] = useState(
    filters.reduce((acc, _, i) => ({ ...acc, [i]: true }), {})
  );
  const [isOpen, setIsOpen] = useState(true);
  const [minPrice, setMinPrice] = useState(1000);
  const [maxPrice, setMaxPrice] = useState(3000);

  // State for tracking current image index for each product
  const [currentIndices, setCurrentIndices] = useState(
    products.reduce((acc, product) => ({ ...acc, [product.id]: 0 }), {})
  );

  const toggleSection = (index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleSectionTwo = (index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const minLimit = 0;
  const maxLimit = 5000;
  const gap = 100;

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleMinChange = (e) => {
    let value = Number(e.target.value);
    if (value < minLimit) value = minLimit;
    if (value > maxPrice - gap) value = maxPrice - gap;
    setMinPrice(value);
  };

  const handleMaxChange = (e) => {
    let value = Number(e.target.value);
    if (value > maxLimit) value = maxLimit;
    if (value < minPrice + gap) value = minPrice + gap;
    setMaxPrice(value);
  };

  const handleMinRange = (e) => {
    const value = Math.min(Number(e.target.value), maxPrice - gap);
    setMinPrice(value);
  };

  const handleMaxRange = (e) => {
    const value = Math.max(Number(e.target.value), minPrice + gap);
    setMaxPrice(value);
  };

  const renderProductImages = (product) => (
    <div className="relative h-44 md:h-64 w-full">
      <div className="md:hidden">
        <Swiper
          loop={true}
          pagination={{
            clickable: true,
          }}
          modules={[Pagination]}
          className="h-44 w-full aspect-square"
        >
          {product.image.map((image, index) => (
            <SwiperSlide key={index}>
              <img
                src={image}
                alt={`${product.title} - ${index + 1}`}
                className="w-full h-full "
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <img
        src={product.image[0]}
        alt={product.title}
        className="w-full h-full  hidden md:block"
      />
    </div>
  );

  return (
    <>
      <div className="flex flex-col py-8 ">
        <nav className="text-sm text-brown mb-8 flex items-start  md:items-center gap-2 px-6">
          <a href="/" className="hover:underline">
            Home
          </a>
          <FaAngleRight />
          <span>Anniversary Ring</span>
        </nav>

        <h1 className="text-2xl md:text-3xl font-semibold text-black px-6">
          Anniversary Ring
        </h1>

        <div className="flex flex-col md:flex-row justify-between gap-4 md:gap-0 mt-2 md:mt-8">
          <div className=" w-full px-4 md:w-[20%] hidden md:block">
            <div className="w-full p-4 space-y-6">
              {filters.map((filter, idx) => (
                <div key={idx} className="border-b pb-4">
                  <button
                    onClick={() => toggleSection(idx)}
                    className="w-full flex  items-center gap-3 text-md font-medium uppercase mb-2 text-left cursor-pointer"
                  >
                    {openSections[idx] ? (
                      <HiOutlineChevronUp className="w-4 h-4" />
                    ) : (
                      <HiOutlineChevronDown className="w-4 h-4" />
                    )}
                    {filter.title}
                  </button>

                  {openSections[idx] && (
                    <ul className="space-y-2 pl-1">
                      {filter.options.map((option, i) => (
                        <li
                          key={i}
                          className="flex items-center space-x-2 text-sm text-gray-700"
                        >
                          <input
                            type="checkbox"
                            className="accent-black w-4 h-4"
                            id={`${filter.title}-${option.label}`}
                          />
                          <label
                            htmlFor={`${filter.title}-${option.label}`}
                            className="flex  w-full cursor-pointer"
                          >
                            <span>{option.label}</span>
                            <span className="text-gray-400">
                              ({option.count})
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div className="w-full px-4 py-4 ">
              <div className=" border-b pb-4 ">
                <button
                  onClick={toggleDropdown}
                  className="w-full flex  items-center gap-3 text-md font-medium uppercase mb-2 text-left cursor-pointer"
                >
                  {isOpen ? (
                    <HiOutlineChevronUp className="w-4 h-4" />
                  ) : (
                    <HiOutlineChevronDown className="w-4 h-4" />
                  )}
                  SHOP BY PRICE
                </button>

                {isOpen && (
                  <div className="">
                    {/* Price badges */}
                    <div className="flex justify-between text-sm mb-2 px-1">
                      <div className="bg-brown text-white px-2 py-0.5 rounded text-xs font-semibold">
                        ₹{minPrice.toLocaleString("en-IN")}.00
                      </div>
                      <div className="bg-brown text-white px-2 py-0.5 rounded text-xs font-semibold">
                        ₹{maxPrice.toLocaleString("en-IN")}.00
                      </div>
                    </div>

                    {/* Dual Range Sliders */}
                    <div className="relative mb-4">
                      <div className="relative h-1 bg-gray-200 rounded">
                        <div
                          className="absolute h-1 bg-brown rounded"
                          style={{
                            left: `${(minPrice / maxLimit) * 100}%`,
                            right: `${100 - (maxPrice / maxLimit) * 100}%`,
                          }}
                        />
                      </div>
                      <input
                        type="range"
                        min={minLimit}
                        max={maxLimit}
                        step={100}
                        value={minPrice}
                        onChange={handleMinRange}
                        className="absolute w-full h-1 top-0 appearance-none pointer-events-none opacity-0 z-10"
                      />
                      <div
                        className="absolute w-4 h-4 bg-brown rounded-full -translate-y-1/2 cursor-pointer"
                        style={{ left: `${(minPrice / maxLimit) * 100}%` }}
                        title={`Min: ₹${minPrice}`}
                      />
                      <input
                        type="range"
                        min={minLimit}
                        max={maxLimit}
                        step={100}
                        value={maxPrice}
                        onChange={handleMaxRange}
                        className="absolute w-full h-1 top-0 appearance-none pointer-events-none opacity-0 z-20"
                      />
                      <div
                        className="absolute w-4 h-4 bg-brown rounded-full -translate-y-1/2 cursor-pointer"
                        style={{ left: `${(maxPrice / maxLimit) * 100}%` }}
                        title={`Max: ₹${maxPrice}`}
                      />
                    </div>

                    {/* Input Fields */}
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={minPrice}
                        min={minLimit}
                        max={maxPrice - gap}
                        onChange={handleMinChange}
                        className="w-1/2 border border-gray-300 text-sm px-3 py-2 rounded focus:outline-none"
                        placeholder="Min"
                      />
                      <input
                        type="number"
                        value={maxPrice}
                        min={minPrice + gap}
                        max={maxLimit}
                        onChange={handleMaxChange}
                        className="w-1/2 border border-gray-300 text-sm px-3 py-2 rounded focus:outline-none"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="w-full px-4 py-4 space-y-6">
              {filtersTwo.map((filter, idx) => (
                <div key={idx} className="border-b pb-2">
                  <button
                    onClick={() => toggleSectionTwo(idx)}
                    className="w-full flex  items-center gap-3 text-md font-medium uppercase mb-2 text-left cursor-pointer"
                  >
                    {openSections[idx] ? (
                      <HiOutlineChevronUp className="w-4 h-4" />
                    ) : (
                      <HiOutlineChevronDown className="w-4 h-4" />
                    )}
                    {filter.title}
                  </button>

                  {openSections[idx] && (
                    <ul className="space-y-2 pl-1">
                      {filter.options.map((option, i) => (
                        <li
                          key={i}
                          className="flex items-center space-x-2 text-sm text-gray-700"
                        >
                          <input
                            type="checkbox"
                            className="accent-black w-4 h-4"
                            id={`${filter.title}-${option.label}`}
                          />
                          <label
                            htmlFor={`${filter.title}-${option.label}`}
                            className="flex  w-full cursor-pointer"
                          >
                            <span>{option.label}</span>
                            <span className="text-gray-400">
                              ({option.count})
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="w-full md:w-[80%] ">
            {" "}
            <div className="px-6 py-2">
              <div className="mb-6 space-y-4">
                <div className="w-full max-w-full relative hidden md:block">
                  <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Products"
                    className="w-full pl-12 pr-4 py-3 border border-gray-200  focus:outline-none focus:ring-2 focus:ring-black text-xs"
                  />
                </div>

                <div className="flex flex-row sm:items-center sm:justify-between gap-4">
                  <div className=" text-xs sm:text-sm font-medium">
                    <span className="text-black font-semibold">66</span>{" "}
                    <span className="text-gray-500">Products</span>
                  </div>

                  <div className=" gap-3 hidden md:bloflexck">
                    <select
                      value={showCount}
                      onChange={(e) => setShowCount(Number(e.target.value))}
                      className="bg-[#f7f3f3] text-xs sm:text-sm font-medium text-gray-700 px-4 py-2 border border-gray-200 focus:outline-none"
                    >
                      <option value={8}>Show 8</option>
                      <option value={16}>Show 16</option>
                      <option value={32}>Show 32</option>
                    </select>

                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      className="bg-[#f7f3f3] text-xs sm:text-sm font-medium text-gray-700 px-4 py-2 border border-gray-200 focus:outline-none"
                    >
                      <option value="A-Z">Alphabetically, A-Z</option>
                      <option value="Z-A">Alphabetically, Z-A</option>
                      <option value="Low-High">Price: Low to High</option>
                      <option value="High-Low">Price: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white  hover:shadow-md transition duration-200 overflow-hidden relative"
                  >
                    <button className="absolute top-2 md:top-4 z-20 right-2  md:right-4  p-2 bg-transparent rounded-full cursor-pointer  transition">
                      <FaRegHeart className="text-gray-600" />
                    </button>
                    {/* <div className="relative overflow-hidden md:hidden">
                      <div
                        className="flex transition-transform duration-300 ease-out"
                        style={{
                          transform: `translateX(-${
                            currentIndices[product.id] * 100
                          }%)`,
                          width: `${product.image.length * 100}%`,
                        }}
                        onTouchStart={(e) => handleTouchStart(product.id, e)}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                      >
                        {product.image.map((image, index) => (
                          <div
                            key={index}
                            className="w-full flex-shrink-0"
                            style={{ width: `${100 / product.image.length}%` }}
                          >
                            <img
                              src={image}
                              alt={`${product.title} - ${index + 1}`}
                              className="w-full h-44 "
                            />
                          </div>
                        ))}
                      </div>

                      {product.image.length > 1 && (
                        <div className="flex justify-center mt-2 space-x-2 absolute bottom-2 left-0 right-0">
                          {product.image.map((_, index) => (
                            <button
                              key={index}
                              onClick={() =>
                                setCurrentIndices((prev) => ({
                                  ...prev,
                                  [product.id]: index,
                                }))
                              }
                              className={`w-2 h-2 rounded-full ${
                                index === currentIndices[product.id]
                                  ? "bg-gray-800"
                                  : "bg-gray-300"
                              }`}
                              aria-label={`Go to image ${index + 1}`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <img
                      src={product.image[0]}
                      alt={product.title}
                      className="w-full h-44 md:h-64  hidden md:block"
                    /> */}
                    {renderProductImages(product)}

                    <div className="p-4">
                      <Link to={product.link}>
                        <h3 className="text-sm text-gray-700 font-medium  h-20 hidden md:block ">
                          {product.title}
                        </h3>
                        <h3 className="text-sm text-gray-700 font-medium h-20 block md:hidden">
                          {product.title.split(" ").slice(0, 10).join(" ")}
                        </h3>
                        <div className=" items-center space-x-2 hidden md:flex">
                          <span className="text-gray-400 line-through text-sm">
                            ₹{product.oldPrice.toLocaleString()}
                          </span>
                          <span className="text-lg font-semibold text-gray-900">
                            ₹{product.price.toLocaleString()}
                          </span>
                        </div>
                        <div className=" items-start space-x-2 flex flex-col md:hidden">
                          <span className="text-lg font-semibold text-gray-900">
                            ₹{product.price.toLocaleString()}
                          </span>
                          <span className="text-gray-400 line-through text-sm">
                            ₹{product.oldPrice.toLocaleString()}
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar  */}
          <>
            <MobileFilterDrawer
              filters={filters}
              filtersTwo={filtersTwo}
            />
          </>
        </div>
      </div>
    </>
  );
});

export default product;
