import React from "react";

const wishlistItems = [
  {
    id: 1,
    title: "North Star Diamond Ring",
    price: "₹3,64,841.00",
    quantity: 1,
    image: "/home/Related3.png",
  },
  {
    id: 2,
    title: "Intricate Wonder Diamond Bracelet",
    price: "₹41,356.00",
    quantity: 1,
    image: "/home/Related3.png",
  },
  {
    id: 3,
    title: "Alluring Diamond Drop Pendant",
    price: "₹7,596.00",
    quantity: 1,
    image: "/home/Related3.png",
  },
];

const Wishlist = ({ onClose }) => {
  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-medium">Wishlist (4)</h2>
        <button 
          onClick={onClose} 
          className="text-3xl cursor-pointer lg:hidden"
        >
          ×
        </button>
      </div>
      
      {/* Mobile View */}
      <div className="lg:hidden border-t-2">
        {wishlistItems.map((item) => (
          <div key={item.id} className="border-b py-4">
            <div className="flex justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-16 h-16 object-contain"
                />
                <div>
                  <h3 className="text-sm font-medium">{item.title}</h3>
                  <p className="text-sm">From {item.price}</p>
                </div>
              </div>
              <button className="text-xl">×</button>
            </div>
            <div className="mt-4 flex justify-between items-center">
              <div className="text-sm">Qty: {item.quantity}</div>
              <button className="bg-brown text-sm hover:shadow-md text-white py-2 px-4">
                Add To Cart
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Desktop View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-[#F1CEC0] text-center text-sm uppercase">
              <th className="p-4 font-medium">Remove</th>
              <th className="p-4 font-medium">Image</th>
              <th className="p-4 font-medium">Title</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium">Quantity</th>
              <th className="p-4 font-medium">Add to Cart</th>
            </tr>
          </thead>
          <tbody>
            {wishlistItems.map((item, index) => (
              <tr
                key={item.id}
                className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}
              >
                <td className="p-4 text-center text-xl cursor-pointer">×</td>
                <td className="p-4 text-sm">
                  <div className="flex justify-center items-center">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-16 h-16 object-contain"
                    />
                  </div>
                </td>
                <td className="p-4 text-sm text-center">{item.title}</td>
                <td className="p-4 text-sm text-center">From {item.price}</td>
                <td className="p-4 text-sm text-center">{item.quantity}</td>
                <td className="p-4 text-sm">
                  <div className="flex justify-center items-center">
                    <button className="bg-brown text-sm hover:shadow-md text-white py-3 px-6">
                      Add To Cart
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Wishlist;