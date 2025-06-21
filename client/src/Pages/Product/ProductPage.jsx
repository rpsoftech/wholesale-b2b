import React, { useState } from "react";
import { FaAngleRight, FaRegHeart } from "react-icons/fa6";
import { FiSearch, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import { HiOutlineChevronUp } from "react-icons/hi";
import { HiOutlineChevronDown } from "react-icons/hi";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { Pagination, Navigation, Autoplay } from "swiper/modules";
import MobileFilterDrawer from "./MobileFilterDrawer";
import { getPublicProductVariant } from "../../api/Public/publicApi";
import { useEffect } from "react";
import useFiltration from "../../Hooks/useFilteration";
import DataLoading from "../../components/Loaders/DataLoading";
import { getMetalVariant } from "../../api/Admin/MetalApi";
import { getGemstoneVariant } from "../../api/Admin/GemstoneApi";
import { fetchGlobalMakingCharges } from "../../api/Admin/MakingChargeApi";
import { getJewelleryType } from "../../api/Admin/JewelleryApi";
import {
  getKarigarDetails,
  getProductSize,
  getProductStyle,
} from "../../api/Admin/ProductApi";
import { getGlobalDiscounts } from "../../api/Admin/GlobalDiscount";
import { getOccassion } from "../../api/Admin/OccationAPi";
import { getCollection } from "../../api/Admin/CollectionApi";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const ProductPage = React.memo(() => {
  const [search, setSearch] = useState("");
  const [showCount, setShowCount] = useState(16);
  const [sort, setSort] = useState("A-Z");
  const [isOpen, setIsOpen] = useState(true);
  const [isWeightOpen, setIsWeightOpen] = useState(true);

  const [openSections, setOpenSections] = useState({});

  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState();
  const [loading, setLoading] = useState(false);

  const [filterOptions, setFilterOptions] = React.useState({
    metalVariant: [],
    gemstoneVariant: [],
    makingCharge: [],
    jewelleryType: [],
    productSize: [],
    globalDiscounts: [],
    occasion: [],
    productStyle: [],
    collection: [],
    makingChargeWeightRangeOptions: [],
    globalMakingChargesOptions: [],
    karigarOptions: [],
  });

  // Handle price slider change
  const handlePriceSliderChange = (value) => {
    handleFilterChangeHook({
      target: {
        name: "minPrice",
        value: value[0],
      },
    });
    handleFilterChangeHook({
      target: {
        name: "maxPrice",
        value: value[1],
      },
    });
  };

  // Handle weight slider change
  const handleWeightSliderChange = (value) => {
    handleFilterChangeHook({
      target: {
        name: "minWeight",
        value: value[0],
      },
    });
    handleFilterChangeHook({
      target: {
        name: "maxWeight",
        value: value[1],
      },
    });
  };

  // Get current slider values
  const priceSliderValues = [filters.minPrice || 0, filters.maxPrice || 100000];
  const weightSliderValues = [filters.minWeight || 0, filters.maxWeight || 100];

  useEffect(() => {
    const fetchAllFilterOptions = async () => {
      setLoading(true);
      try {
        const [
          metalVariantRes,
          gemstoneVariantRes,
          makingChargeRes,
          jewelleryTypeRes,
          productSizeRes,
          globalDiscountsRes,
          occasionRes,
          productStyleRes,
          collectionRes,
          karigarDetailsRes,
        ] = await Promise.all([
          getMetalVariant(),
          getGemstoneVariant(),
          fetchGlobalMakingCharges(),
          getJewelleryType(),
          getProductSize(),
          getGlobalDiscounts(),
          getOccassion(),
          getProductStyle(),
          getCollection(),
          getKarigarDetails(),
        ]);

        setFilterOptions({
          metalVariant: metalVariantRes.data?.data?.metalVariant || [],
          gemstoneVariant: gemstoneVariantRes.data?.data?.gemstoneVariant || [],
          makingCharge: makingChargeRes.data?.data || [],
          jewelleryType: jewelleryTypeRes.data?.data.jewelryType || [],
          productSize: productSizeRes.data?.data || [],
          globalDiscounts: globalDiscountsRes.data?.data.discounts || [],
          occasion: occasionRes.data?.data.result || [],
          productStyle: productStyleRes.data?.data.result || [],
          collection: collectionRes.data?.data?.collection || [],
          karigarOptions: karigarDetailsRes.data.data || [],
          makingChargeWeightRangeOptions: [],
          globalMakingChargesOptions: [],
        });

        // Initialize open sections for each filter category
        const sections = {};
        Object.keys(filterOptions).forEach((key, index) => {
          sections[index] = true;
        });
        setOpenSections(sections);
      } catch (error) {
        console.log("Error fetching filter options:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllFilterOptions();
  }, []);

  const fetchProductData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getPublicProductVariant({
        page,
        search: debouncedSearch,
        limit: filters.pageSize || 10,
        ...filters,
      });
      setProducts(response.data.data.productVariant);
      setPagination(response.data.data.pagination);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData(filters.page);
  }, [
    debouncedSearch,
    filters.page,
    filters.minWeight,
    filters.maxWeight,
    filters.metalVariantId,
    filters.gemstoneVariantId,
    filters.sortBy,
    filters.sortOrder,
    filters.isActive,
    filters.isFeatured,
    filters.isNewArrival,
    filters.minPrice,
    filters.maxPrice,
    filters.occasionId,
    filters.productStyleId,
    filters.collectionId,
    filters.jewelryTypeId,
    filters.startDate,
    filters.endDate,
    filters.globalDiscountId,
    filters.globalMakingChargesId,
    filters.karigarId,
    filters.productSizeId,
    filters.makingChargeWeightRangeId,
    filters.makingChargeCategorySetId,
  ]);

  const toggleSection = (index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleDropdown = () => setIsOpen(!isOpen);
  const toggleWeightDropdown = () => setIsWeightOpen(!isWeightOpen);

  const renderProductImages = (product) => (
    <div className="relative h-44 md:h-64 w-full">
      <div className="">
        <Swiper
          loop={true}
          pagination={{
            clickable: true,
          }}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          modules={[Pagination, Autoplay]}
          className="h-40 md:h-64 w-full aspect-square"
        >
          {product.productVariantImage.map((image, index) => (
            <SwiperSlide key={index}>
              {image.imageUrl.endsWith(".mp4") ? (
                <video
                  src={image.imageUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-fit"
                  alt={`${product.productVariantTitle} - ${index + 1}`}
                />
              ) : (
                <img
                  src={image.imageUrl}
                  alt={`${product.productVariantTitle} - ${index + 1}`}
                  className="w-full h-full object-fit"
                />
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );

  // Helper function to transform filter options into display format
  const getFilterDisplayData = () => {
    return [
      {
        title: "jewelryTypeId",
        displayTitle: "SHOP BY JEWELLERY TYPE",
        options: filterOptions.jewelleryType.map((type) => ({
          id: type.id,
          label: type.name,
          count: 0,
        })),
      },
      {
        title: "productStyleId",
        displayTitle: "SHOP BY STYLE",
        options: filterOptions.productStyle.map((style) => ({
          id: style.id,
          label: style.name,
          count: 0,
        })),
      },
      {
        title: "metalVariantId",
        displayTitle: "SHOP BY METAL",
        options: filterOptions.metalVariant.map((metal) => ({
          id: metal.id,
          label: metal?.metalType?.name + `- ${metal?.purityLabel}`,
          count: 0,
        })),
      },
      {
        title: "gemstoneVariantId",
        displayTitle: "SHOP BY GEMSTONE",
        options: filterOptions.gemstoneVariant.map((gemstone) => ({
          id: gemstone.id,
          label: gemstone.gemstoneType?.name + `- ${gemstone.clarity}`,
          count: 0,
        })),
      },
      {
        title: "occasionId",
        displayTitle: "SHOP BY OCCASION",
        options: filterOptions.occasion.map((occasion) => ({
          id: occasion.id,
          label: occasion.name,
          count: 0,
        })),
      },
      {
        title: "collectionId",
        displayTitle: "SHOP BY COLLECTION",
        options: filterOptions.collection.map((collection) => ({
          id: collection.id,
          label: collection.name,
          count: 0,
        })),
      },
    ];
  };

  const filterDisplayData = getFilterDisplayData();

  return (
    <>
      <div className="flex flex-col py-4 md:py-8">
        <div className="flex items-start flex-col md:flex-row justify-between gap-0 md:gap-0 mt-2">
          <div className="md:sticky md:top-4 md:h-screen overflow-y-auto scrollbarWidthNone border-r-2 w-full md:px-4 md:w-[20%]">
            <nav className="text-sm text-brown mb-2 md:mb-4 flex items-start md:items-center gap-2 px-4 md:px-6">
              <a href="/" className="hover:underline">
                Home
              </a>
              <FaAngleRight />
              <span>Anniversary Ring</span>
            </nav>

            <h1 className="text-2xl md:text-2xl font-semibold text-black px-4 md:px-6">
              Anniversary Ring
            </h1>

            <div className="w-full p-4 space-y-4 hidden md:block ">
              {filterDisplayData.map((filter, idx) => (
                <div key={idx} className="border-b pb-4">
                  <button
                    onClick={() => toggleSection(idx)}
                    className="w-full flex items-center gap-3 text-md font-medium uppercase mb-2 text-left cursor-pointer"
                  >
                    {openSections[idx] ? (
                      <HiOutlineChevronUp className="w-4 h-4" />
                    ) : (
                      <HiOutlineChevronDown className="w-4 h-4" />
                    )}
                    {filter.displayTitle}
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
                            name={filter.title}
                            value={option.id}
                            checked={filters[
                              filter.title.toLowerCase().replace(/ /g, "_")
                            ]?.includes(option.id)}
                            onChange={handleFilterChangeHook}
                          />
                          <label
                            htmlFor={`${filter.title}-${option.label}`}
                            className="flex w-full cursor-pointer"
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

            {/* Price Range Filter */}
            <div className="w-full px-4 py-4 hidden md:block">
              <div className="border-b pb-4">
                <button
                  onClick={toggleDropdown}
                  className="w-full flex items-center gap-3 text-md font-medium uppercase mb-2 text-left cursor-pointer"
                >
                  {isOpen ? (
                    <HiOutlineChevronUp className="w-4 h-4" />
                  ) : (
                    <HiOutlineChevronDown className="w-4 h-4" />
                  )}
                  SHOP BY PRICE
                </button>

                {isOpen && (
                  <div className="px-2">
                    <div className="relative">
                      <Slider
                        value={priceSliderValues}
                        onValueChange={handlePriceSliderChange}
                        min={0}
                        max={100000}
                        step={100}
                        minStepsBetweenThumbs={100}
                        className="w-full"
                      />
                      <div className="flex justify-between mt-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm text-muted-foreground">
                              ₹{priceSliderValues[0].toLocaleString("en-IN")}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Minimum price</p>
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm text-muted-foreground">
                              ₹{priceSliderValues[1].toLocaleString("en-IN")}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Maximum price</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Weight Range Filter */}
            <div className="w-full px-4 py-4 hidden md:block">
              <div className="border-b pb-4">
                <button
                  onClick={toggleWeightDropdown}
                  className="w-full flex items-center gap-3 text-md font-medium uppercase mb-2 text-left cursor-pointer"
                >
                  {isWeightOpen ? (
                    <HiOutlineChevronUp className="w-4 h-4" />
                  ) : (
                    <HiOutlineChevronDown className="w-4 h-4" />
                  )}
                  SHOP BY WEIGHT (g)
                </button>

                {isWeightOpen && (
                  <div className="px-2">
                    <div className="relative">
                      <Slider
                        value={weightSliderValues}
                        onValueChange={handleWeightSliderChange}
                        min={0}
                        max={100}
                        step={1}
                        minStepsBetweenThumbs={1}
                        className="w-full"
                      />
                      <div className="flex justify-between mt-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm text-muted-foreground">
                              {weightSliderValues[0]}g
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Minimum weight</p>
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm text-muted-foreground">
                              {weightSliderValues[1]}g
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Maximum weight</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="w-full md:w-[80%] mt-2 md:mt-10">
            <div className="px-4 md:px-6 py-2">
              <div className="mb-6 space-y-4">
                <div className="flex items-center justify-between gap-5">
                  <div className="w-full max-w-full relative hidden md:block">
                    <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl" />
                    <input
                      type="text"
                      name="search"
                      value={filters.search}
                      onChange={handleFilterChangeHook}
                      placeholder="Search Products"
                      autoComplete="off"
                      className="w-full pl-12 pr-4 py-3 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black text-xs"
                    />
                    {filters.search && (
                      <button
                        onClick={clearFilters}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <FiX className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={clearFilters}
                    className=" text-white px-6 py-3 bg-[#ce967e] cp hover:shadow-md transition duration-200 text-xs sm:text-sm font-medium  "
                  >
                    Clear
                  </button>
                </div>

                <div className="flex flex-row sm:items-center sm:justify-between gap-4">
                  <div className="text-xs sm:text-sm font-medium">
                    <span className="text-black font-semibold">
                      {pagination?.totalCount || products.length}
                    </span>{" "}
                    <span className="text-gray-500">Products</span>
                  </div>

                  <div className="gap-3 hidden md:flex">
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
              <div
                className="grid  gap-4 md:gap-6"
                style={{
                  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                }}
              >
                {loading ? (
                  <div className="h-20 col-span-2 lg:col-span-4 text-center">
                    <DataLoading />
                  </div>
                ) : products?.length > 0 ? (
                  products.map((product) => (
                    <div
                      key={product.id}
                      className="bg-white hover:shadow-md transition duration-200 overflow-hidden relative"
                    >
                      <button className="absolute top-2 md:top-4 z-20 right-2 md:right-4 p-2 bg-transparent rounded-full cursor-pointer transition">
                        <FaRegHeart className="text-gray-600" />
                      </button>

                      {renderProductImages(product)}

                      <div className="p-2">
                        <Link
                          to={`/shop-all/details/${product.products?.productSlug}`}
                        >
                          <h3 className="text-sm text-black font-medium h-12 hidden md:block">
                            {product.productVariantTitle}
                          </h3>
                          <h3 className="text-xs text-black font-normal h-16 block md:hidden">
                            {product.productVariantTitle
                              .split(" ")
                              .slice(0, 10)
                              .join(" ")}
                          </h3>

                          <div className="items-center space-x-2 hidden md:flex">
                            <span className="text-gray-400 line-through text-sm">
                              ₹{product.finalPrice.toLocaleString()}
                            </span>
                            <span className="text-lg font-semibold text-gray-900">
                              ₹{product.sellingPrice.toLocaleString()}
                            </span>
                          </div>
                          <div className="items-start space-x-2 flex flex-col md:hidden">
                            <span className="text-sm font-medium text-gray-900">
                              ₹{product.sellingPrice.toLocaleString()}
                            </span>
                            <span className="text-gray-400 line-through text-xs">
                              ₹{product.finalPrice.toLocaleString()}
                            </span>
                          </div>
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-24 col-span-2 lg:col-span-4 text-center">
                    <div className="flex justify-center items-center">
                      <span className="text-gray-500">No Data Available</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <MobileFilterDrawer filters={filterDisplayData} />
        </div>
      </div>
    </>
  );
});

export default ProductPage;
