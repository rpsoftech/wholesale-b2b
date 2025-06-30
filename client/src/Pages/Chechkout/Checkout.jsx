import React, { useState } from "react";
import { useCart } from "../../Context/CartContext";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { CurrencyContext } from "../../Context/CurrencyContext";
import { useContext } from "react";
import { Skeleton } from "../../components/ui/skeleton";
import { getUserAddress, createUserAddress } from "../../api/User/AddressApi";
import useAuth from "../../Hooks/useAuth";
import { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { createOrder } from "../../api/Public/publicApi";

const Checkout = () => {
  const { convertPrice, currency, getCurrencySymbol } =
    useContext(CurrencyContext);

  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const { cartData, loading } = useCart();
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await getUserAddress();
        if (response.data.data && user) {
          const formattedAddresses = response.data.data.map((address) => ({
            id: address.id,
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            address: `${address.houseNo}, ${address.street}\n${address.landMark}\n${address.city}, ${address.postalCode}\n${address.state}, ${address.country}`,
            mobile: address.phone || user.phone || "",
            tag: address.tag || "HOME",
            isDefault: address.isBilling,
            rawAddress: address, // Store the raw address data for selection
          }));
          setAddresses(formattedAddresses);
        }
      } catch (error) {
        console.log("Error fetching addresses:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const addressForm = useFormik({
    initialValues: {
      houseNo: "",
      landMark: "",
      street: "",
      city: "",
      state: "",
      country: "India",
      postalCode: "",
      phone: user?.phone || "",
      isBilling: false,
    },
    validationSchema: Yup.object({
      houseNo: Yup.string().required("House number is required"),
      landMark: Yup.string().required("Landmark is required"),
      street: Yup.string().required("Street is required"),
      city: Yup.string().required("City is required"),
      state: Yup.string().required("State is required"),
      country: Yup.string().required("Country is required"),
      postalCode: Yup.string().required("Postal code is required"),
      phone: Yup.string()
        .required("Phone number is required")
        .matches(/^[0-9]{10}$/, "Phone number must be 10 digits"),
    }),
    onSubmit: async (values) => {
      setFormLoading(true);
      try {
        const response = await createUserAddress(values);
        if (response.status === 201) {
          toast.success("Address created successfully!");

          const newAddresses = await getUserAddress();
          if (newAddresses.data.data && user) {
            const formattedAddresses = newAddresses.data.data.map(
              (address) => ({
                id: address.id,
                name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
                address: `${address.houseNo}, ${address.street}\n${address.landMark}\n${address.city}, ${address.postalCode}\n${address.state}, ${address.country}`,
                mobile: address.phone || user.phone || "",
                tag: address.tag || "HOME",
                isDefault: address.isBilling,
                rawAddress: address,
              })
            );
            setAddresses(formattedAddresses);
          }
          setShowAddressForm(false);
          addressForm.resetForm();
        }
      } catch (error) {
        console.log("Error creating address:", error);
      } finally {
        setFormLoading(false);
      }
    },
  });

  const AddressCard = ({
    id,
    name,
    address,
    mobile,
    tag,
    isDefault,
    rawAddress,
  }) => {
    return (
      <div
        className={`bg-white shadow-md border p-4 mb-6 cursor-pointer ${
          selectedAddress?.id === id ? "border-2 border-brown" : ""
        }`}
        onClick={() => setSelectedAddress(rawAddress)}
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="font-medium">{name}</p>
            <p className="mt-1 text-sm whitespace-pre-line">{address}</p>
            <p className="mt-2 font-medium">Mobile: {mobile}</p>
          </div>
          <span className="bg-gray-100 text-xs px-2 py-1 rounded">{tag}</span>
        </div>
        {isDefault && (
          <span className="inline-block mt-2 text-xs bg-brown text-white px-2 py-1 rounded">
            Default
          </span>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="bg-white shadow-md border p-4 mb-6">
        <div className="flex justify-between items-start">
          <div className="w-full">
            <Skeleton className="h-4 w-40 mb-2" />
            <Skeleton className="h-4 w-48 mb-2" />
            <Skeleton className="h-4 w-52 mb-2" />
            <Skeleton className="h-4 w-52 mt-2" />
            <Skeleton className="h-4 w-56 mt-4" />
          </div>
          <Skeleton className="h-6 w-16 rounded" />
        </div>

        <div className="flex border-t mt-4 pt-3 text-sm">
          <Skeleton className="h-9 w-1/2" />
          <Skeleton className="h-9 w-px mx-1" />
          <Skeleton className="h-9 w-1/2" />
        </div>
      </div>
    );
  }

  const displayPrice = (price) => {
    return `${getCurrencySymbol(currency)}${convertPrice(price).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  };

  const renderProductImages = (productVariant, isCartItem = false) => (
    <div
      className={`relative ${
        isCartItem ? "w-16 h-16  md:w-16 md:h-16" : "w-full aspect-square"
      }`}
    >
      <Swiper
        loop={true}
        pagination={
          !isCartItem
            ? {
                clickable: true,
              }
            : false
        }
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        modules={[Pagination, Autoplay]}
        className={`${isCartItem ? "w-full h-full" : "w-full aspect-square"}`}
      >
        {productVariant.productVariantImage.length === 0 ? (
          <SwiperSlide>
            <div className="flex items-center bg-gray-200 justify-center h-full w-full">
              <span className="text-gray-400 text-xs sm:text-sm font-semibold">
                No Image
              </span>
            </div>
          </SwiperSlide>
        ) : (
          productVariant.productVariantImage.map((image, index) => (
            <SwiperSlide key={`${image.imageUrl}-${index}`}>
              {image.imageUrl.endsWith(".mp4") ? (
                <video
                  src={image.imageUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  aria-label={`${productVariant.productVariantTitle} video ${
                    index + 1
                  }`}
                />
              ) : (
                <img
                  src={image.imageUrl}
                  alt={`${productVariant.productVariantTitle} - ${index + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              )}
            </SwiperSlide>
          ))
        )}
      </Swiper>
    </div>
  );

  const handleOrderSubmit = async () => {
    if (!selectedAddress) {
      toast.error("Please select a shipping address");
      return;
    }

    try {
      const orderData = {
        addressId: selectedAddress.id,
        paymentMethod: paymentMethod === "razorpay" ? "RAZORPAY" : "PAYPAL",
        totalAmount: cartData?.cartSummery.subTotal,
        gstAmount: "0",
        discountAmount: cartData?.cartSummery.totalDiscount,
        finalAmount: cartData?.cartSummery.grandTotal,
        couponId: null,
        orderItems: cartData?.cart?.cartItems.map((item) => ({
          productVariantId: item.productVariant.id,
          quantity: item.quantity,
          priceAtPurchase: item.priceAtAddition,
          gst: "0",
          total: item.priceAtAddition * item.quantity,
        })),
      };
      console.log("Order Data:", orderData);

      debugger;
      if (paymentMethod === "razorpay") {
        // First create the order
        const orderResponse = await createOrder(orderData);

        if (orderResponse.data) {
          // Then load Razorpay script and initiate payment
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => {
            const options = {
              key: "YOUR_RAZORPAY_KEY",
              amount: orderData.finalAmount * 100, // Razorpay expects amount in paise
              currency: "INR",
              name: "Your Company Name",
              description: "Order Payment",
              order_id: orderResponse.data.razorpayOrderId, // You'll need to return this from your backend
              handler: function (response) {
                // Handle successful payment
                toast.success("Payment successful!");
                // You might want to verify the payment on your backend
              },
              prefill: {
                name: `${user?.firstName} ${user?.lastName}`,
                email: user?.email,
                contact: selectedAddress.phone || user?.phone,
              },
              theme: {
                color: "#F37254",
              },
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
          };
          document.body.appendChild(script);
        }
      } else if (paymentMethod === "paypal") {
        // Handle PayPal integration similarly
        const orderResponse = await createOrder(orderData);
        // Redirect to PayPal or implement PayPal buttons
      }
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Failed to create order. Please try again.");
    }
  };

  return (
    <div className="min-h-screen 2xl:container mx-auto bg-white p-3 sm:p-6 md:p-12 grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="md:col-span-3 text-xs sm:text-sm lg:col-span-2 xl:col-span-3 space-y-6">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-medium text-md sm:text-lg">Shipping Address</h2>
            {!showAddressForm && (
              <button
                onClick={() => setShowAddressForm(true)}
                className="bg-brown text-white px-4 py-2 rounded text-sm"
              >
                Add New Address
              </button>
            )}
          </div>

          {showAddressForm ? (
            <div className="bg-white  p-4 mb-6">
              <h3 className="font-medium mb-4">Add New Address</h3>
              <form onSubmit={addressForm.handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <input
                      type="text"
                      name="houseNo"
                      placeholder="House No/Building Name"
                      className="w-full border-2 border-gray px-4 py-2"
                      value={addressForm.values.houseNo}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                    />
                    {addressForm.touched.houseNo &&
                    addressForm.errors.houseNo ? (
                      <div className="text-red-500 text-xs mt-1">
                        {addressForm.errors.houseNo}
                      </div>
                    ) : null}
                  </div>

                  <div>
                    <input
                      type="text"
                      name="landMark"
                      placeholder="Landmark"
                      className="w-full border-2 border-gray px-4 py-2"
                      value={addressForm.values.landMark}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                    />
                    {addressForm.touched.landMark &&
                    addressForm.errors.landMark ? (
                      <div className="text-red-500 text-xs mt-1">
                        {addressForm.errors.landMark}
                      </div>
                    ) : null}
                  </div>

                  <div>
                    <input
                      type="text"
                      name="street"
                      placeholder="Street"
                      className="w-full border-2 border-gray px-4 py-2"
                      value={addressForm.values.street}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                    />
                    {addressForm.touched.street && addressForm.errors.street ? (
                      <div className="text-red-500 text-xs mt-1">
                        {addressForm.errors.street}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        name="city"
                        placeholder="City"
                        className="w-full border-2 border-gray px-4 py-2"
                        value={addressForm.values.city}
                        onChange={addressForm.handleChange}
                        onBlur={addressForm.handleBlur}
                      />
                      {addressForm.touched.city && addressForm.errors.city ? (
                        <div className="text-red-500 text-xs mt-1">
                          {addressForm.errors.city}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        name="state"
                        placeholder="State"
                        className="w-full border-2 border-gray px-4 py-2"
                        value={addressForm.values.state}
                        onChange={addressForm.handleChange}
                        onBlur={addressForm.handleBlur}
                      />
                      {addressForm.touched.state && addressForm.errors.state ? (
                        <div className="text-red-500 text-xs mt-1">
                          {addressForm.errors.state}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        name="country"
                        placeholder="Country"
                        className="w-full border-2 border-gray px-4 py-2"
                        value={addressForm.values.country}
                        onChange={addressForm.handleChange}
                        onBlur={addressForm.handleBlur}
                      />
                      {addressForm.touched.country &&
                      addressForm.errors.country ? (
                        <div className="text-red-500 text-xs mt-1">
                          {addressForm.errors.country}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        name="postalCode"
                        placeholder="Postal Code"
                        className="w-full border-2 border-gray px-4 py-2"
                        value={addressForm.values.postalCode}
                        onChange={addressForm.handleChange}
                        onBlur={addressForm.handleBlur}
                      />
                      {addressForm.touched.postalCode &&
                      addressForm.errors.postalCode ? (
                        <div className="text-red-500 text-xs mt-1">
                          {addressForm.errors.postalCode}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      name="phone"
                      placeholder="Phone Number"
                      className="w-full border-2 border-gray px-4 py-2"
                      value={addressForm.values.phone}
                      onChange={addressForm.handleChange}
                      onBlur={addressForm.handleBlur}
                    />
                    {addressForm.touched.phone && addressForm.errors.phone ? (
                      <div className="text-red-500 text-xs mt-1">
                        {addressForm.errors.phone}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="isBilling"
                      id="isBilling"
                      className="mr-2"
                      checked={addressForm.values.isBilling}
                      onChange={addressForm.handleChange}
                    />
                    <label htmlFor="isBilling">Set as billing address</label>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddressForm(false);
                        addressForm.resetForm();
                      }}
                      className="px-4 py-2 border border-gray-300 rounded"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={formLoading}
                      className="px-4 py-2 bg-brown text-white rounded"
                    >
                      {formLoading ? (
                        <span className="animate-pulse">Saving...</span>
                      ) : (
                        "Save Address"
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          ) : (
            <>
              {addresses.length > 0 ? (
                addresses.map((address) => (
                  <AddressCard key={address.id} {...address} />
                ))
              ) : (
                <div className="bg-white shadow-md border p-4 mb-6 text-center">
                  <p>No addresses found. Please add an address.</p>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="mt-2 bg-brown text-white px-4 py-2 rounded text-sm"
                  >
                    Add Address
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div>
          <h2 className="font-medium text-md sm:text-lg mb-2">
            Shipping Method
          </h2>
        </div>

        <div>
          <h2 className="font-medium text-md sm:text-lg mb-2">Payment</h2>
          <div className="space-y-4">
            <label className="flex items-center border-2 border-gray px-4 py-2 ">
              <input
                type="radio"
                name="payment"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={() => setPaymentMethod("razorpay")}
                className="mr-2"
              />
              Razorpay Payment Gateway
            </label>
            <label className="flex items-center border-2 border-gray px-4 py-2 ">
              <input
                type="radio"
                name="payment"
                value="paypal"
                checked={paymentMethod === "paypal"}
                onChange={() => setPaymentMethod("paypal")}
                className="mr-2"
              />
              PayPal
            </label>
          </div>
        </div>

        <div>
          <h2 className="font-medium text-md sm:text-lg mb-2">
            Billing Address
          </h2>
          <div className="space-y-4">
            <label className="flex items-center border-2 border-gray px-4 py-2 ">
              <input
                type="radio"
                checked={billingSameAsShipping}
                onChange={() => setBillingSameAsShipping(true)}
                className="mr-2"
              />
              Same as Shipping address
            </label>
            <label className="flex items-center border-2 border-gray px-4 py-2 ">
              <input
                type="radio"
                checked={!billingSameAsShipping}
                onChange={() => setBillingSameAsShipping(false)}
                className="mr-2"
              />
              Use a different billing address
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOrderSubmit}
          className="w-full bg-brown cursor-pointer hover:shadow-md text-white py-3  mt-4 font-medium"
          disabled={!selectedAddress && addresses.length > 0}
        >
          Pay Now
        </button>
      </div>

      <div className="bg-[#F6DCD3] p-4  md:col-span-2 lg:col-span-3 xl:col-span-2 space-y-4 h-fit">
        <div className="space-y-2 py-5 px-0 sm:px-5 overflow-y-auto h-[200px] scrollbarWidthThin">
          {loading ? (
            <div className="space-y-2 overflow-y-auto h-[200px] scrollbarWidthThin">
              {[...Array(2)].map((_, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Skeleton className="h-14 w-16  bg-white" />
                  <div className="flex justify-between w-full items-start">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32 sm:w-40  bg-white" />
                      <Skeleton className="h-3 w-24  bg-white" />
                    </div>
                    <div className="space-y-1 text-right">
                      <Skeleton className="h-4 w-16 ml-auto  bg-white" />
                      <Skeleton className="h-3 w-12 ml-auto  bg-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : cartData?.cart?.cartItems.length > 0 ? (
            cartData?.cart?.cartItems.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                {renderProductImages(item.productVariant, true)}
                <div className="flex justify-between w-full items-start">
                  <p className="text-xs sm:text-sm text-balance font-medium ">
                    {item.productVariant.productVariantTitle}

                    <p className="text-xs text-balance font-normal">
                      Size: {item.productSize?.label} {item.productSize?.unit}
                    </p>
                  </p>

                  <p className="text-right  text-xs sm:text-sm font-medium">
                    {" "}
                    {displayPrice(item.priceAtAddition)}
                    <p className="text-xs text-balance font-normal">
                      Qty: {item.quantity}
                    </p>
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500">
              Your cart is empty. Add items to proceed.
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 text-xs sm:text-sm">
            <div className="flex  flex-col w-full sm:w-[70%] gap-0">
              <input
                type="text"
                placeholder="Discount/Voucher/Referral Code"
                className="w-full border-2 bg-white border-gray px-3 py-2 "
              />
              <div className="flex border-2 -mt-1 border-gray  bg-white overflow-hidden">
                <input
                  type="text"
                  placeholder="Referred By :"
                  className=" px-3 py-2 border-r border-gray outline-none w-[60%] "
                  readOnly
                />
                <input
                  type="text"
                  placeholder="Name of the Person"
                  className="flex-1 px-3 py-2 outline-none "
                />
              </div>
            </div>
            <button className="bg-lightBrown cursor-pointer py-2 w-[30%] border border-black">
              Apply
            </button>
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="text-sm space-y-2 mt-10 text-black">
          {cartData?.cartSummery.subTotal > 0 && (
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span> {displayPrice(cartData?.cartSummery.subTotal)}</span>
            </div>
          )}
          {cartData?.cartSummery.totalDiscount > 0 && (
            <div className="flex justify-between ">
              <span>Order discount:</span>
              <span>
                -{" "}
                <span>
                  {" "}
                  {displayPrice(cartData?.cartSummery.totalDiscount)}
                </span>
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping:</span>
            <span>Free</span>
          </div>
          <div className="flex justify-between font-medium text-black text-md sm:text-lg">
            <span>Total:</span>
            <span> {displayPrice(cartData?.cartSummery.grandTotal)}</span>
          </div>
          {/* <div className="text-sm text-gray-500">
            Including ₹1699.00 in taxes
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
