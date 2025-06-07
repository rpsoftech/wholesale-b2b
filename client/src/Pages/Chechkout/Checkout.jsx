import React, { useState } from "react";

const Checkout = () => {
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");

  return (
    <div className="min-h-screen bg-white p-6 md:p-12 grid grid-cols-1 md:grid-cols-5 gap-6">
      <div className="md:col-span-3 space-y-6">
        <div>
          <h2 className="font-medium text-lg mb-2">Contact</h2>
          <input
            type="text"
            placeholder="Email or mobile phone number"
            className="w-full  border-2 border-gray px-4 py-2 "
          />
        </div>

        <div>
          <h2 className="font-medium text-lg mb-2">Delivery</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Country/Region"
              className="w-full border-2 border-gray px-4 py-2 "
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="First Name"
                className="w-1/2 border-2 border-gray px-4 py-2 "
              />
              <input
                type="text"
                placeholder="Last Name"
                className="w-1/2 border-2 border-gray px-4 py-2 "
              />
            </div>
            <input
              type="text"
              placeholder="Address"
              className="w-full border-2 border-gray px-4 py-2 "
            />
            <input
              type="text"
              placeholder="Apartment, suite, etc. (optional)"
              className="w-full border-2 border-gray px-4 py-2 "
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="City"
                className="w-1/3 border-2 border-gray px-4 py-2 "
              />
              <input
                type="text"
                placeholder="State"
                className="w-1/3 border-2 border-gray px-4 py-2 "
              />
              <input
                type="text"
                placeholder="Pin code"
                className="w-1/3 border-2 border-gray px-4 py-2 "
              />
            </div>
            <input
              type="text"
              placeholder="Phone number"
              className="w-full border-2 border-gray px-4 py-2 "
            />
            <div className="flex items-center mt-1">
              <input type="checkbox" className="mr-2" />
              <label>Save this information for next time.</label>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-medium text-lg mb-2">Shipping Method</h2>
          <select className="w-full border-2 border-gray px-4 py-2 ">
            <option>Select Method</option>
          </select>
        </div>

        <div>
          <h2 className="font-medium text-lg mb-2">Payment</h2>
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
          <h2 className="font-medium text-lg mb-2">Billing Address</h2>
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
          type="submit"
          className="w-full bg-brown cursor-pointer hover:shadow-md text-white py-3  mt-4 font-medium"
        >
          Pay Now
        </button>
      </div>

      <div className="bg-[#F6DCD3] p-4  md:col-span-2 space-y-4 h-fit">
        <div className="space-y-2 py-5 px-5 overflow-y-auto h-[200px] scrollbarWidthThin">
          {[1, 2, 3, 4, 5, 6].map((_, i) => (
            <div key={i} className="flex items-start gap-2">
              <img
                src="/home/Related1.png"
                alt="Product"
                loading="lazy"
                className="w-16 h-16 object-cover"
              />
              <div className="flex justify-between items-center">
                <p className="text-sm text-balance">
                  MIYZA IGI Certified Lab-Grown 1 Carat (0.50 Carat Each x 2pcs)
                  Diamond Earrings in 14K Hallmark Gold
                </p>
                <p className="text-right text-sm font-medium">₹55,916.00</p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-end gap-5">
            <div className="flex flex-col w-[70%] gap-0">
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
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹1,07,235.00</span>
          </div>
          <div className="flex justify-between ">
            <span>Order discount:</span>
            <span>-₹1,000</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping:</span>
            <span>Free</span>
          </div>
          <div className="flex justify-between font-medium text-black text-lg">
            <span>Total:</span>
            <span>₹1,07,235.00</span>
          </div>
          <div className="text-sm text-gray-500">
            Including ₹1699.00 in taxes
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
