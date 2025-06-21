import { useEffect, useState } from "react";
import { FaAngleDown, FaAngleUp, FaRegHeart } from "react-icons/fa6";
import { MdKeyboardArrowRight } from "react-icons/md";
import RelatedSuggestions from "./RelatedSuggestion";
import { fetchProductBySlug } from "../../api/Public/publicApi";
import { useNavigate, useParams } from "react-router-dom";
import DataLoading from "../../components/Loaders/DataLoading";
import DiamondLoader from "../../components/Loaders/LoadingPage";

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
      <div className="flex justify-center items-center h-screen">
        <DiamondLoader />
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
      <div className="conatiner px-4 md:px-14 py-4">
        <h3 className="flex md:sticky top-2 flex-wrap items-center text-xs sm:text-sm text-black font-medium mb-4 sm:mb-6">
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10 mx-auto">
          <div className="lg:sticky md:top-10 self-start lg:col-span-2">
            <div className="bg-white flex flex-col sm:flex-row-reverse items-start gap-4 md:gap-6">
              <div className="w-full aspect-square flex justify-center items-start">
                {selectedImage &&
                  (selectedImage.endsWith(".mp4") ? (
                    <video
                      src={selectedImage}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="object-fit w-full h-full max-h-[500px] md:max-h-[600px]"
                      alt={product.name}
                    />
                  ) : (
                    <img
                      src={selectedImage}
                      alt={product.name}
                      loading="lazy"
                      className="object-fit w-full h-full max-h-[500px] md:max-h-[600px]"
                    />
                  ))}
              </div>

              <div className="flex sm:flex-col gap-6  pb-2 sm:pb-0 w-full sm:w-auto">
                {productVariant?.productVariantImage?.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`w-20 h-20 sm:w-28 sm:h-[100px] flex-shrink-0 border cursor-pointer ${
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
          <div className="flex flex-col gap-4 md:gap-6">
            <h1 className="text-md md:text-3xl font-medium">
              {productVariant?.productVariantTitle || product.name}
            </h1>

            {/* Price Section */}
            <div className="flex items-center gap-3 md:gap-4 text-sm md:text-lg">
              {discountPercentage > 0 && (
                <>
                  <span className="line-through text-gray-500">
                    {formatPrice(productVariant.finalPrice)}
                  </span>
                  <span className="text-black text-lg md:text-2xl">
                    {formatPrice(productVariant.sellingPrice)}
                  </span>
                  <span className="brown text-white text-sm md:text-base px-2 md:px-4 py-1">
                    {discountPercentage}% OFF
                  </span>
                </>
              )}
              {discountPercentage === 0 && (
                <span className="text-black text-lg md:text-2xl">
                  {formatPrice(productVariant.sellingPrice)}
                </span>
              )}
            </div>

            {/* Product Options */}
            <div className="space-y-4 md:space-y-6">
              {/* Material */}
              <div>
                <label className="block mb-1 md:mb-2 font-medium">
                  Jewellery Material
                </label>
                <select
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm md:text-base"
                >
                  <option>{metalVariant?.purityLabel}</option>
                </select>
              </div>

              {/* Metal Type */}
              <div>
                <label className="block mb-1 md:mb-2 font-medium">
                  Metal Type
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm md:text-base"
                >
                  <option>{metalVariant?.metalType?.name}</option>
                </select>
              </div>

              {/* Ring Size */}
              {productVariant?.productSize?.length > 0 && (
                <div>
                  <label className="mb-1 md:mb-2 font-medium flex justify-between items-center text-sm md:text-base">
                    Select Ring Size
                    <a
                      href="/ring-size-chart"
                      className="text-brown text-xs md:text-base"
                    >
                      Ring Size Chart
                    </a>
                  </label>
                  <select
                    value={ringSize}
                    onChange={(e) => setRingSize(e.target.value)}
                    className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm md:text-base"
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

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 mt-2">
              <div className="flex gap-3 md:gap-4 text-sm md:text-base">
                <button className="flex-1 cursor-pointer bg-white hover:bg-[#ce967e]  border-2 border-brown text-[#ce967e] hover:text-white px-3 md:px-4 py-2 md:py-3 font-medium transition-colors duration-300 ease-in-out">
                  Add To Cart
                </button>
                <button className="flex-1 cursor-pointer flex items-center bg-white hover:bg-black justify-center gap-2 border-2 border-black text-black hover:text-white px-3 md:px-4 py-2 md:py-3 font-medium transition-colors duration-300 ease-in-out">
                  <FaRegHeart /> Add To Wishlist
                </button>
              </div>

              <button className="w-full brown hover:shadow-md cursor-pointer text-white px-3 md:px-4 py-2 md:py-3 font-semibold transition text-sm md:text-base">
                Buy Now
              </button>

              <div className="mt-8 ">
                <div className="max-w-4xl mx-auto p-0 sm:py-6 space-y-8 text-gray-800 text-sm">
                  <section>
                    <h2
                      className="text-md sm:text-lg font-normal flex justify-between items-center border-t pt-3 mb-4 cursor-pointer"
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
                          className="mb-4"
                        />

                        <h3 className="text-base font-medium mb-2 text-[#595959]">
                          Item Details
                        </h3>
                        <table className="w-full text-xs sm:text-sm mb-6 table-auto  text-left stripe">
                          <tbody className="">
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray w-1/2  px-3">
                                SKU
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                {productVariant?.sku}
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray  px-3">
                                Style
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                {product.productStyle?.name}
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Gross Weight (Product)
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                {productVariant?.metalWeightInGram} Grams
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray  px-3">
                                Collection
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                {product.collection?.name}
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Metal Type & Color
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                {metalVariant?.purityLabel}{" "}
                                {metalVariant?.metalType?.name}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {gemstoneVariant && (
                          <>
                            <h3 className="text-base font-medium mb-2">
                              Diamond and Gemstone
                            </h3>
                            <table className="w-full text-xs sm:text-sm table-auto  text-left">
                              <tbody className="">
                                <tr className="bg-gray">
                                  <td className="py-3 font-normal text-gray w-1/2 bg-gray px-3">
                                    Total Carat Weight
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {productVariant?.gemstoneWeightInCarat}{" "}
                                    Carat
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-3 font-normal text-gray w-1/2 bg-gray px-3">
                                    Main Diamond Shape
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {gemstoneVariant?.shape}
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td className="py-3 font-normal text-gray  px-3">
                                    Main Diamond Color
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {gemstoneVariant.color}
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-3 font-normal text-gray bg-gray px-3">
                                    Main Diamond Clarity
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {gemstoneVariant.clarity}
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td className="py-3 font-normal text-gray  px-3">
                                    Main Diamond Cut
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {gemstoneVariant.cut}
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-3 font-normal text-gray  px-3">
                                    Certification
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {gemstoneVariant.certification}
                                  </td>
                                </tr>
                                <tr className="bg-gray">
                                  <td className="py-3 font-normal text-gray w-1/2 bg-gray px-3">
                                    Main Diamond Type
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {gemstoneVariant.gemstoneType?.name}
                                  </td>
                                </tr>

                                <tr className="bg-white">
                                  <td className="py-3 font-normal text-gray px-3">
                                    Side Diamond Weight
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {productVariant.sideDiamondWeight} Carat
                                  </td>
                                </tr>
                                <tr className="bg-white">
                                  <td className="py-3 font-normal text-gray px-3">
                                    Number of Diamonds
                                  </td>
                                  <td className="py-3 px-3 font-medium text-darkGray">
                                    {productVariant.numberOfDiamonds}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </>
                        )}

                        <p className="text-xs text-darkGray mt-4 font-medium tracking-wide">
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
                      className="text-md sm:text-lg font-normal flex justify-between items-center border-t-2 pt-2 mb-4 cursor-pointer"
                      onClick={() => toggleSection("shipping")}
                    >
                      Shipping and Returns
                      {openSections.shipping ? <FaAngleUp /> : <FaAngleDown />}
                    </h2>
                    {openSections.shipping && (
                      <p className="text-xs text-darkGray mt-4 font-medium tracking-wide">
                        {productVariant?.returnPolicyText}
                      </p>
                    )}
                  </section>

                  <section>
                    <h2
                      className="text-md sm:text-lg font-normal flex justify-between items-center border-t-2 pt-2 mb-4 cursor-pointer"
                      onClick={() => toggleSection("price")}
                    >
                      Price Breakup
                      {openSections.price ? <FaAngleUp /> : <FaAngleDown />}
                    </h2>
                    {openSections.price && (
                      <>
                        <div className="border-2 border-brown text-xs sm:text-sm  overflow-hidden mb-4">
                          <div className="grid grid-cols-1 bg-white p-3 font-medium">
                            <span className="text-center">Metal Details</span>
                          </div>
                          <div className="grid grid-cols-2 bg-brown  text-white p-3 font-medium border-t">
                            <span>Gold Weight</span>
                            <span className="text-right">Value</span>
                          </div>

                          <div className="grid grid-cols-2 p-3 border-t">
                            <span>{productVariant.metalWeightInGram} gms</span>
                            <span className="text-right">
                              {formatPrice(metalVariant.metalPriceInGram)}
                            </span>
                          </div>
                        </div>

                        {gemstoneVariant && (
                          <div className="border-2 border-brown text-xs sm:text-sm  overflow-hidden mb-4">
                            <div className="grid grid-cols-1 bg-white p-3 font-medium">
                              <span className="text-center">
                                Gemstone Details
                              </span>
                            </div>
                            <div className="grid grid-cols-2 bg-brown  text-white p-3 font-medium border-t">
                              <span>Gemstone</span>
                              <span className="text-right">Value</span>
                            </div>

                            <div className="grid grid-cols-2 p-3 border-t">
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

                        <div className="border-2 border-brown text-xs sm:text-sm overflow-hidden mb-4">
                          <div className="grid grid-cols-1 bg-white p-3 font-medium">
                            <span className="text-center">Making Details</span>
                          </div>
                          <div className="grid grid-cols-2 bg-brown  text-white p-3 font-medium border-t">
                            <span>Components</span>
                            <span className="text-right">Value</span>
                          </div>

                          <div className="grid grid-cols-2 p-3 border-t">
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
                    <div className=" border-t text-xs sm:text-sm border-brown overflow-hidden font-normal bg-white">
                      <div className="grid grid-cols-2 border-2 border-brown font-normal p-3 border-t">
                        <span>Net Value</span>
                        <span className="text-right">
                          {formatPrice(
                            productVariant.sellingPrice - productVariant.gst
                          )}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-3 border-t">
                        <span>GST({productVariant.gst}%)</span>
                        <span className="text-right">
                          {(productVariant.gst)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-3 border-t ">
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

        {/* <RelatedSuggestions /> */}
      </div>
    </>
  );
}
