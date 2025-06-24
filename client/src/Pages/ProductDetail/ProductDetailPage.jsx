import { useEffect, useState } from "react";
import { FaAngleDown, FaAngleUp, FaRegHeart } from "react-icons/fa6";
import { MdKeyboardArrowRight } from "react-icons/md";
import RelatedSuggestions from "./RelatedSuggestion";
import { fetchProductBySlug } from "../../api/Public/publicApi";
import { useNavigate, useParams } from "react-router-dom";
import DataLoading from "../../components/Loaders/DataLoading";
import DiamondLoader from "../../components/Loaders/LoadingPage";
import { Skeleton } from "../../components/ui/skeleton";

export default function ProductDetailPage() {
  const [selectedImage, setSelectedImage] = useState("");
  const [material, setMaterial] = useState("14K");
  const [tone, setTone] = useState("White Gold");
  const [ringSize, setRingSize] = useState("");

  const { sku } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const response = await fetchProductBySlug(sku);
        setProduct(response.data.data);
        console.log("Product Details:", response.data.data);
        
        // Set first image as default selected image
        if (
          response.data.data?.productVariant?.[0]?.productVariantImage?.length >
          0
        ) {
          setSelectedImage(
            response.data.data.productVariant[0].productVariantImage[0].imageUrl
          );
        }
      } catch (error) {
        toast.error("Failed to fetch product details");
        console.log("Error fetching product details:", error);
        navigate("/shop-all");
      } finally {
        setLoading(false);
      }
    };

    if (sku) {
      fetchProductDetails();
    }
  }, [sku, navigate]);

  const extractTextFromHTML = (html) => {
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || doc.body.innerText || "";
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const [openSections, setOpenSections] = useState({
    description: true,
    shipping: true,
    price: true,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  if (loading || !product) {
    return (
      <div className="container-fluid mx-auto px-4 md:px-14 py-4">
        <div className="flex md:sticky top-2 flex-wrap items-center text-xs sm:text-sm md:text-xs mb-4 sm:mb-6">
          <div className="flex items-center flex-wrap">
            <Skeleton className="h-4 w-12 mr-1" />
            <Skeleton className="h-4 w-4 mx-1" />
            <Skeleton className="h-4 w-20 mr-1" />
            <Skeleton className="h-4 w-4 mx-1" />
          </div>
          <Skeleton className="h-4 w-48 mt-1 sm:mt-0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 xl:gap-12 mx-auto">
          <div className="lg:sticky md:top-10 self-start lg:col-span-2">
            <div className="bg-white flex flex-col sm:flex-row-reverse items-start gap-4 md:gap-5">
              <div className="w-full aspect-square">
                <Skeleton className="w-full h-full max-h-[350px] sm:max-h-[450px] md:max-h-[500px] xl:max-h-[600px]" />
              </div>

              <div className="flex sm:flex-col gap-3 sm:gap-4 pb-2 sm:pb-0 w-full sm:w-auto">
                {[...Array(4)].map((_, idx) => (
                  <Skeleton
                    key={idx}
                    className="w-14 h-14 sm:w-18 sm:h-18 md:w-24 md:h-20 flex-shrink-0"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:gap-4 md:gap-5">
            <Skeleton className="h-6 w-3/4 sm:h-7 md:h-8" />

            <div className="flex items-center gap-2 sm:gap-3 md:gap-3">
              <Skeleton className="h-5 w-16 sm:h-6 md:h-7" />
              <Skeleton className="h-6 w-20 sm:h-7 md:h-8" />
              <Skeleton className="h-5 w-12 px-2 py-1" />
            </div>

            <div className="space-y-3 sm:space-y-4 md:space-y-5">
              <div>
                <Skeleton className="h-4 w-32 mb-1 sm:mb-1" />
                <Skeleton className="w-full h-10" />
              </div>

              <div>
                <Skeleton className="h-4 w-24 mb-1 sm:mb-1" />
                <Skeleton className="w-full h-10" />
              </div>

              <div>
                <div className="flex justify-between mb-1 sm:mb-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="w-full h-10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const productVariant = product.productVariant?.[0];
  const metalVariant = productVariant?.metalVariant;
  const gemstoneVariant = productVariant?.gemstoneVariant;

  // Calculate discount percentage if applicable
  const discountPercentage =
    productVariant?.sellingPrice && productVariant?.finalPrice
      ? Math.round(
          ((productVariant.finalPrice - productVariant.sellingPrice) /
            productVariant.finalPrice) *
            100
        )
      : 0;

  return (
    <>
      <div className="container-fluid mx-auto px-4 md:px-14 py-4">
        <h3 className="flex md:sticky top-2 flex-wrap items-center text-xs sm:text-sm md:text-xs text-black font-medium mb-4 sm:mb-6">
          <span className="text-brown flex items-center flex-wrap">
            <span className="whitespace-nowrap">Home</span>
            <MdKeyboardArrowRight className="mx-1" />
            <span className="whitespace-nowrap">
              {product.jewelryType?.name}
            </span>
            <MdKeyboardArrowRight className="mx-1" />
          </span>
          <span className="text-wrap mt-1 sm:mt-0">{product.name}</span>
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 xl:gap-12 mx-auto">
          <div className="lg:sticky md:top-10 self-start lg:col-span-2">
            <div className="bg-white flex flex-col sm:flex-row-reverse items-start gap-4 md:gap-5">
              <div className="w-full aspect-square flex justify-center items-start">
                {selectedImage &&
                  (selectedImage.endsWith(".mp4") ? (
                    <video
                      src={selectedImage}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="object-fit w-full h-full max-h-[350px] sm:max-h-[450px] md:max-h-[500px] xl:max-h-[600px]"
                      alt={product.name}
                    />
                  ) : (
                    <img
                      src={selectedImage}
                      alt={product.name}
                      loading="lazy"
                      className="object-fit w-full h-full max-h-[350px] sm:max-h-[450px] md:max-h-[500px] xl:max-h-[600px]"
                    />
                  ))}
              </div>

              <div className="flex sm:flex-col gap-3 sm:gap-4 pb-2 sm:pb-0 w-full sm:w-auto overflow-x-auto sm:overflow-visible">
                {productVariant?.productVariantImage?.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`w-14 h-14 sm:w-18 sm:h-18 md:w-24 md:h-20 flex-shrink-0 border cursor-pointer ${
                      selectedImage === img.imageUrl
                        ? "border-brown"
                        : "border-gray-300"
                    }`}
                  >
                    {img.imageUrl.endsWith(".mp4") ? (
                      <video
                        src={img.imageUrl}
                        muted
                        playsInline
                        className="w-full h-full object-fit"
                        alt={`Thumbnail ${idx + 1}`}
                      />
                    ) : (
                      <img
                        src={img.imageUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-fit"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Product Info Section */}
          <div className="flex flex-col gap-3 sm:gap-4 md:gap-5">
            <h1 className="text-md sm:text-lg md:text-2xl font-medium">
              {productVariant?.productVariantTitle || product.name}
            </h1>

            <div className="flex items-center gap-2 sm:gap-3 md:gap-3 text-sm sm:text-base md:text-base">
              {discountPercentage > 0 && (
                <>
                  <span className="line-through text-gray-500">
                    {formatPrice(productVariant.finalPrice)}
                  </span>
                  <span className="text-black text-base sm:text-lg md:text-xl">
                    {formatPrice(productVariant.sellingPrice)}
                  </span>
                  <span className="brown text-white text-xs sm:text-sm md:text-sm px-2 sm:px-2 md:px-3 py-1">
                    {discountPercentage}% OFF
                  </span>
                </>
              )}
              {discountPercentage === 0 && (
                <span className="text-black text-base sm:text-lg md:text-xl">
                  {formatPrice(productVariant.sellingPrice)}
                </span>
              )}
            </div>

            <div className="space-y-3 sm:space-y-4 md:space-y-5">
              <div>
                <label className="block mb-1 sm:mb-1 font-medium text-sm sm:text-sm md:text-sm">
                  Jewellery Material
                </label>
                <select
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm sm:text-sm"
                >
                  <option>{metalVariant?.purityLabel}</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 sm:mb-1 font-medium text-sm sm:text-sm md:text-sm">
                  Metal Type
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm sm:text-sm"
                >
                  <option>{metalVariant?.metalType?.name}</option>
                </select>
              </div>

              {productVariant?.productSize?.length > 0 && (
                <div>
                  <label className="mb-1 sm:mb-1 font-medium flex justify-between items-center text-xs sm:text-sm md:text-sm">
                    Select Ring Size
                    <a
                      href="/ring-size-chart"
                      className="text-brown text-xs sm:text-sm md:text-sm"
                    >
                      Ring Size Chart
                    </a>
                  </label>
                  <select
                    value={ringSize}
                    onChange={(e) => setRingSize(e.target.value)}
                    className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm sm:text-sm"
                  >
                    <option value="">Select Size</option>
                    {productVariant.productSize.map((size) => (
                      <option key={size.id} value={size.label}>
                        {size.label} {size.unit}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:gap-2 mt-1 sm:mt-2">
              <div className="flex gap-2 sm:gap-2 md:gap-3 text-xs md:text-xs xl:text-sm">
                <button className="flex-1 cursor-pointer bg-white hover:bg-[#ce967e] border-2 border-brown text-[#ce967e] hover:text-white px-2 sm:px-2 md:px-3 py-1 sm:py-1 md:py-2 font-medium transition-colors duration-300 ease-in-out">
                  Add To Cart
                </button>
                <button className="flex-1 cursor-pointer flex items-center bg-white hover:bg-black justify-center gap-1 sm:gap-1 border-2 border-black text-black hover:text-white px-2 sm:px-2 md:px-3 py-1 sm:py-1 md:py-2 font-medium transition-colors duration-300 ease-in-out">
                  <FaRegHeart className="text-sm sm:text-sm" /> Add To Wishlist
                </button>
              </div>

              <button className="w-full brown hover:shadow-md cursor-pointer text-white px-2 sm:px-2 md:px-3 py-1 sm:py-1 md:py-2 font-semibold transition text-xs sm:text-sm md:text-sm">
                Buy Now
              </button>

              <div className="mt-3 sm:mt-4 md:mt-5">
                <div className="max-w-4xl mx-auto p-0 sm:py-2 md:py-4 space-y-4 md:space-y-5 text-gray-800 text-xs sm:text-xs">
                  <section>
                    <h2
                      className="text-sm sm:text-sm md:text-base font-normal flex justify-between items-center border-t pt-2 sm:pt-2 mb-1 sm:mb-2 cursor-pointer"
                      onClick={() => toggleSection("description")}
                    >
                      Product Description
                      {openSections.description ? (
                        <FaAngleUp />
                      ) : (
                        <FaAngleDown />
                      )}
                    </h2>
                    {openSections.description && (
                      <>
                        <div
                          dangerouslySetInnerHTML={{
                            __html: product.description,
                          }}
                          className="mb-1 sm:mb-2 text-xs sm:text-xs"
                        />

                        <h3 className="text-sm sm:text-sm font-medium mb-1 sm:mb-1 text-[#595959]">
                          Item Details
                        </h3>
                        <table className="w-full text-xs sm:text-xs mb-2 sm:mb-3 table-auto text-left stripe">
                          <tbody className="">
                            <tr className="bg-gray">
                              <td className="py-1 sm:py-2 font-normal text-gray w-1/2 px-1 sm:px-2">
                                SKU
                              </td>
                              <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                {productVariant?.sku}
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                Style
                              </td>
                              <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                {product.productStyle?.name}
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                Gross Weight (Product)
                              </td>
                              <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                {productVariant?.metalWeightInGram} Grams
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                Collection
                              </td>
                              <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                {product.collection?.name}
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                Metal Type & Color
                              </td>
                              <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                {metalVariant?.purityLabel}{" "}
                                {metalVariant?.metalType?.name}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {gemstoneVariant && (
                          <>
                            <h3 className="text-sm sm:text-sm font-medium mb-1 sm:mb-1">
                              Diamond and Gemstone
                            </h3>
                            <table className="w-full text-xs sm:text-xs table-auto text-left">
                              <tbody className="">
                                <tr className="bg-gray">
                                  <td className="py-1 sm:py-2 font-normal text-gray w-1/2 bg-gray px-1 sm:px-2">
                                    Total Carat Weight
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {productVariant?.gemstoneWeightInCarat}{" "}
                                    Carat
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-1 sm:py-2 font-normal text-gray w-1/2 bg-gray px-1 sm:px-2">
                                    Main Diamond Shape
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {gemstoneVariant?.shape}
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                    Main Diamond Color
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {gemstoneVariant.color}
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-1 sm:py-2 font-normal text-gray bg-gray px-1 sm:px-2">
                                    Main Diamond Clarity
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {gemstoneVariant.clarity}
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                    Main Diamond Cut
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {gemstoneVariant.cut}
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                    Certification
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {gemstoneVariant.certification}
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-1 sm:py-2 font-normal text-gray w-1/2 bg-gray px-1 sm:px-2">
                                    Main Diamond Type
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {gemstoneVariant.gemstoneType?.name}
                                  </td>
                                </tr>

                                <tr className="bg-white">
                                  <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                    Side Diamond Weight
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {productVariant.sideDiamondWeight} Carat
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td className="py-1 sm:py-2 font-normal text-gray px-1 sm:px-2">
                                    Number of Diamonds
                                  </td>
                                  <td className="py-1 sm:py-2 px-1 sm:px-2 font-medium text-darkGray">
                                    {productVariant.numberOfDiamonds}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </>
                        )}

                        <p className="text-xs text-darkGray mt-1 sm:mt-2 font-medium tracking-wide">
                          <span className="font-semibold">NOTE:</span> Diamond
                          weights are approximate and are subject to change by
                          5%. All diamonds over 0.5 carat will be accompanied
                          with IGI certificates. Upon request, IGI certificates
                          for diamonds under 0.5 carat can be provided
                          separately at additional charges.
                        </p>
                      </>
                    )}
                  </section>

                  <section>
                    <h2
                      className="text-sm sm:text-sm md:text-base font-normal flex justify-between items-center border-t-2 pt-2 mb-1 sm:mb-2 cursor-pointer"
                      onClick={() => toggleSection("shipping")}
                    >
                      Shipping and Returns
                      {openSections.shipping ? <FaAngleUp /> : <FaAngleDown />}
                    </h2>
                    {openSections.shipping && (
                      <p className="text-xs text-darkGray mt-1 sm:mt-2 font-medium tracking-wide">
                        {productVariant?.returnPolicyText}
                      </p>
                    )}
                  </section>

                  <section>
                    <h2
                      className="text-sm sm:text-sm md:text-base font-normal flex justify-between items-center border-t-2 pt-2 mb-1 sm:mb-2 cursor-pointer"
                      onClick={() => toggleSection("price")}
                    >
                      Price Breakup
                      {openSections.price ? <FaAngleUp /> : <FaAngleDown />}
                    </h2>
                    {openSections.price && (
                      <>
                        <div className="border-2 border-brown text-xs sm:text-xs overflow-hidden mb-1 sm:mb-2">
                          <div className="grid grid-cols-1 bg-white p-1 sm:p-2 font-medium">
                            <span className="text-center">Metal Details</span>
                          </div>
                          <div className="grid grid-cols-2 bg-brown text-white p-1 sm:p-2 font-medium border-t">
                            <span>Gold Weight</span>
                            <span className="text-right">Value</span>
                          </div>

                          <div className="grid grid-cols-2 p-1 sm:p-2 border-t">
                            <span>{productVariant.metalWeightInGram} gms</span>
                            <span className="text-right">
                              {formatPrice(metalVariant.metalPriceInGram)}
                            </span>
                          </div>
                        </div>

                        {gemstoneVariant && (
                          <div className="border-2 border-brown text-xs sm:text-xs overflow-hidden mb-1 sm:mb-2">
                            <div className="grid grid-cols-1 bg-white p-1 sm:p-2 font-medium">
                              <span className="text-center">
                                Gemstone Details
                              </span>
                            </div>
                            <div className="grid grid-cols-2 bg-brown text-white p-1 sm:p-2 font-medium border-t">
                              <span>Gemstone</span>
                              <span className="text-right">Value</span>
                            </div>

                            <div className="grid grid-cols-2 p-1 sm:p-2 border-t">
                              <span>
                                {gemstoneVariant.shape} {"- "}
                                {gemstoneVariant.clarity}
                              </span>
                              <span className="text-right">
                                {formatPrice(gemstoneVariant.gemstonePrice)}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="border-2 border-brown text-xs sm:text-xs overflow-hidden mb-1 sm:mb-2">
                          <div className="grid grid-cols-1 bg-white p-1 sm:p-2 font-medium">
                            <span className="text-center">Making Details</span>
                          </div>
                          <div className="grid grid-cols-2 bg-brown text-white p-1 sm:p-2 font-medium border-t">
                            <span>Components</span>
                            <span className="text-right">Value</span>
                          </div>

                          <div className="grid grid-cols-2 p-1 sm:p-2 border-t">
                            <span>Making & Wastage</span>
                            <span className="text-right">
                              {productVariant.MakingChargeWeightRange
                                ?.chargeType === "FIXED"
                                ? formatPrice(
                                    productVariant.MakingChargeWeightRange
                                      ?.chargeValue
                                  )
                                : `${productVariant.MakingChargeWeightRange?.chargeValue}% `}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                    <div className="border-t text-xs sm:text-xs border-brown overflow-hidden font-normal bg-white">
                      <div className="grid grid-cols-2 border-2 border-brown font-normal p-1 sm:p-2 border-t">
                        <span>Net Value</span>
                        <span className="text-right">
                          {formatPrice(
                            productVariant.sellingPrice - productVariant.gst
                          )}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-1 sm:p-2 border-t">
                        <span>GST({productVariant.gst}%)</span>
                        <span className="text-right">{productVariant.gst}</span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-1 sm:p-2 border-t">
                        <span>Grand Total</span>
                        <span className="text-right">
                          {formatPrice(productVariant.finalPrice)}
                        </span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
