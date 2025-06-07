import React from "react";

const cartItems = [
  {
    id: 1,
    image: "/home/Related1.png",
    title:
      "MIYZA IGI Certified Lab–Grown 1 Carat (0.50 Carat Each x 2pcs) Diamond Earrings in 14K Hallmark Gold",
    price: 55916.0,
    originalPrice: 55916.0,
    quantity: 1,
  },
  {
    id: 2,
    image: "/home/Related1.png",
    title:
      "MIYZA IGI Certified Lab–Grown 1 Carat (0.50 Carat Each x 2pcs) Diamond Earrings in 14K Hallmark Gold",
    price: 55916.0,
    originalPrice: 55916.0,
    quantity: 1,
  },
  {
    id: 3,
    image: "/home/Related1.png",
    title:
      "MIYZA IGI Certified Lab–Grown 1 Carat (0.50 Carat Each x 2pcs) Diamond Earrings in 14K Hallmark Gold",
    price: 55916.0,
    originalPrice: 55916.0,
    quantity: 1,
  },
];

const Cart = ({ onClose }) => {
  const total = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white rounded shadow">
      <div className="flex justify-between items-center border-b pb-4 mb-4">
        <h2 className="text-lg font-normal">Your cart ({cartItems.length})</h2>
        <button
          onClick={onClose}
          className="text-2xl hover:rotate-180 transition-all duration-300 ease-in-out cursor-pointer"
        >
          ×
        </button>
      </div>

      <div className="space-y-4 md:space-y-6 overflow-auto">
        {cartItems.map((item) => (
          <div
            key={item.id}
            className="flex gap-3 md:gap-4 items-start border-b pb-3 md:pb-4"
          >
            <img
              src={item.image}
              alt="Product"
              loading="lazy"
              className="w-20 h-20 md:w-36 md:h-36 object-contain"
            />
            <div className="flex-1 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 md:gap-3">
                <p className="text-xs md:text-sm font-semibold text-gray-800 ">
                  {item.title}
                </p>
                <div className="flex flex-col items-end md:items-center ">
                  <div className="text-sm md:text-md font-bold text-black">
                    ₹{item.price.toLocaleString("en-IN")}
                  </div>
                  <div className="line-through text-xs md:text-sm text-gray-400">
                    ₹{item.originalPrice.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
              <div className="mt-2 md:mt-3 flex items-center border-2 w-16 md:w-20 justify-between px-1 md:px-2 py-0.5 md:py-1 rounded border-brown">
                <button className="text-xs md:text-sm text-gray-600 hover:text-black">
                  −
                </button>
                <span className="text-xs md:text-sm font-medium">
                  {item.quantity}
                </span>
                <button className="text-xs md:text-sm text-gray-600 hover:text-black">
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-6 text-lg font-semibold">
        <span className="text-brown">Subtotal:</span>
        <span className="text-brown">₹{total.toLocaleString("en-IN")}</span>
      </div>

      <button className="w-full mt-4 bg-brown text-white py-3">Checkout</button>
    </div>
  );
};

export default Cart;
