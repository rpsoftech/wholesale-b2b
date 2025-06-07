import { useState } from "react";
import { FaAngleDown, FaAngleUp, FaRegHeart } from "react-icons/fa6";
import { MdKeyboardArrowRight } from "react-icons/md";
import RelatedSuggestions from "./RelatedSuggestion";

const images = [
  "/home/Ann1.png",
  "/home/Ann2.png",
  "/home/Ann3.png",
  "/home/Ann4.png",
  "/home/Ann5.png",
];

export default function ProductDetailPage() {
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [material, setMaterial] = useState("14k");
  const [tone, setTone] = useState("White Gold");
  const [ringSize, setRingSize] = useState("");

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

  return (
    <>
      <div className="px-4 md:px-14 py-4">
        <h3 className="flex md:sticky top-2 flex-wrap items-center text-xs sm:text-sm text-black font-medium mb-4 sm:mb-6">
          <span className="text-brown flex items-center flex-wrap">
            <span className="whitespace-nowrap">Home</span>
            <MdKeyboardArrowRight className="mx-1" />
            <span className="whitespace-nowrap">Anniversary Ring</span>
            <MdKeyboardArrowRight className="mx-1" />
          </span>
          <span className="text-wrap mt-1 sm:mt-0">
            0.78 Ct Aurora Luxe Wedding Band Ring For Women
          </span>
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10 mx-auto  ">
          <div className="md:sticky md:top-10 self-start lg:col-span-2">
            <div className="bg-white flex flex-col sm:flex-row-reverse items-start gap-4 md:gap-6">
              <div className="w-full aspect-square flex justify-center items-start">
                <img
                  src={selectedImage}
                  alt="Ring"
                  loading="lazy"
                  className="object-cover w-full h-auto max-h-[500px] md:max-h-[600px]"
                />
              </div>

              <div className="flex sm:flex-col gap-6 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto">
                {images.map((img, idx) => (
                  <img
                    key={idx}
                    loading="lazy"
                    src={img}
                    alt="Thumbnail"
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-20 sm:w-28 sm:h-[100px] object-cover border cursor-pointer flex-shrink-0 ${
                      selectedImage === img ? "border-brown" : "border-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Product Info Section */}
          <div className="flex flex-col gap-4 md:gap-6">
            <h1 className="text-md md:text-3xl font-medium">
              1.00 Ctw Round Lab Grown Diamond Double Twist Engagement Ring
            </h1>

            {/* Price Section */}
            <div className="flex items-center gap-3 md:gap-4 text-sm md:text-lg">
              <span className="line-through text-gray-500">₹15,000.00</span>
              <span className="text-black text-lg md:text-2xl">₹12,000.00</span>
              <span className="brown text-white text-sm md:text-base px-2 md:px-4 py-1">
                62% OFF
              </span>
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
                  <option>14k</option>
                  <option>18k</option>
                </select>
              </div>

              {/* Metal Tone */}
              <div>
                <label className="block mb-1 md:mb-2 font-medium">
                  Metal Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm md:text-base"
                >
                  <option>White Gold</option>
                  <option>Yellow Gold</option>
                  <option>Rose Gold</option>
                </select>
              </div>

              {/* Ring Size */}
              <div>
                <label className="mb-1 md:mb-2 font-medium flex justify-between items-center text-sm md:text-base">
                  Select Ring Size
                  <a href="#" className="text-brown text-xs md:text-base">
                    Ring Size Chart
                  </a>
                </label>
                <select
                  value={ringSize}
                  onChange={(e) => setRingSize(e.target.value)}
                  className="w-full border-2 border-brown bg-[#ce967e]/10 px-3 py-2 focus:outline-none text-sm md:text-base"
                >
                  <option value="">Select Size</option>
                  <option>5</option>
                  <option>6</option>
                  <option>7</option>
                  <option>8</option>
                  <option>9</option>
                </select>
              </div>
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
                                BACD1234
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray  px-3">
                                Style
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                Solitaire Earring
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Gross Weight (Product)
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                0.924 Grams
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray  px-3">
                                Net Gold Weight
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                0.920 Grams
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Metal Type & Color
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                14k Gold Yellow
                              </td>
                            </tr>
                          </tbody>
                        </table>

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
                                1.3 Carat
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray  px-3">
                                Main Diamond Shape
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                Round
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray bg-gray px-3">
                                Main Diamond Weight
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                1.0 Carat
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray  px-3">
                                Main Diamond Color
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                EF
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Main Diamond Clarity
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                VVS1/2, VS1
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray px-3">
                                Main Diamond Cut
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                Excellent
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Certification
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                IGI
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray px-3">
                                Main Diamond Type
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                Lab Grown Diamond
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray  px-3">
                                Side Diamond Weight
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                0.3 Carat
                              </td>
                            </tr>
                            <tr className="bg-white">
                              <td className="py-3 font-normal text-gray px-3">
                                Number of Diamonds
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                24
                              </td>
                            </tr>
                            <tr className="bg-gray">
                              <td className="py-3 font-normal text-gray px-3">
                                Side Diamond Quality
                              </td>
                              <td className="py-3 px-3 font-medium text-darkGray">
                                EF / VS1
                              </td>
                            </tr>
                          </tbody>
                        </table>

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
                      <ul className="list-disc list-outside ml-5 text-xs sm:text-sm space-y-4 text-gray-700">
                        <li>
                          <span className="font-medium text-darkGray">
                            Free Shipping:
                          </span>{" "}
                          Get your order delivered worldwide in just 10-12 days.
                        </li>
                        <li>
                          <span className="font-medium text-darkGray">
                            Express Shipping (USA):
                          </span>{" "}
                          Need it faster? Get it delivered in 4-5 days.
                        </li>
                        <li>
                          <span className="font-medium text-darkGray">
                            30-Day Hassle-Free Returns:
                          </span>{" "}
                          Love it or return it!
                        </li>
                        <li>
                          <span className="font-medium text-darkGray">
                            IGI Certification Policy:
                          </span>{" "}
                          We provide a free Digital Certificate for Lab Grown
                          Diamonds. Physical certificate (if opted) may take
                          additional 7-8 days.
                        </li>
                      </ul>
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
                            <span>Gold Details</span>
                            <span className="text-right">Value</span>
                          </div>

                          <div className="grid grid-cols-2 p-3 border-t">
                            <span>2.300 gms</span>
                            <span className="text-right">₹12040</span>
                          </div>
                        </div>
                        <div className="border-2 border-brown text-xs sm:text-sm  overflow-hidden mb-4">
                          <div className="grid grid-cols-1 bg-white p-3 font-medium">
                            <span className="text-center">Diamond Details</span>
                          </div>
                          <div className="grid grid-cols-2 bg-brown  text-white p-3 font-medium border-t">
                            <span>Lab Diamond</span>
                            <span className="text-right">Value</span>
                          </div>

                          <div className="grid grid-cols-2 p-3 border-t">
                            <span>Round E-F VS</span>
                            <span className="text-right">₹52798</span>
                          </div>
                        </div>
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
                            <span className="text-right">₹2760</span>
                          </div>
                        </div>
                      </>
                    )}
                    <div className=" border-t text-xs sm:text-sm border-brown overflow-hidden font-normal bg-white">
                      <div className="grid grid-cols-2 border-2 border-brown font-normal p-3 border-t">
                        <span>Net Value</span>
                        <span className="text-right">₹33,300</span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-3 border-t">
                        <span>Delivery Charges</span>
                        <span className="text-right">₹200</span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-3 border-t">
                        <span>GST(3%)</span>
                        <span className="text-right">₹2048</span>
                      </div>
                      <div className="grid grid-cols-2 border-2 border-brown p-3 border-t ">
                        <span>Grand Total</span>
                        <span className="text-right">₹70323</span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>

        <RelatedSuggestions />
      </div>
    </>
  );
}
