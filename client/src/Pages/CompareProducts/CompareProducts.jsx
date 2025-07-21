import React from "react";

const products = [
  {
    id: 1,
    name: "Minimal Diamond Cluster Pendant Set",
    image: "/images/product1.jpg",
    price: "₹94,990",
    originalPrice: "₹99,000",
    discount: "4% off",
    rating: "4.6",
    reviews: "830 Ratings & 78 Reviews",
    shortDesc:
      "Elegant and eye-catching, this ring showcases a central cluster of baguette-cut diamonds encased in a brilliant oval halo. Set on a diamond-studded band, its refined sparkle and timeless shape make it a perfect choice for special moments - from engagements to everyday luxury.",
    weight: "1.758000 gm",
    diamondWeight: "0.17",
    stoneDetail: "22950.00",
  },
  {
    id: 2,
    name: "Chain Design Diamond and Rose Gold Pendant Set",
    image: "/images/product2.jpg",
    price: "₹56,990",
    originalPrice: "₹82,789",
    discount: "31% off",
    rating: "4.5",
    reviews: "9,009 Ratings & 779 Reviews",
    shortDesc:
      "Our diamond pendant set exudes charm and allure, adding a touch of sparkle to any occasion.",
    weight: "3.380000 gm",
    diamondWeight: "0.24",
    stoneDetail: "25200.00",
  },
  {
    id: 3,
    name: "Elegant Cluster Diamond Ring",
    image: "/images/product3.jpg",
    price: "₹99,990",
    originalPrice: "₹1,54,990",
    discount: "35% off",
    rating: "4.3",
    reviews: "52 Ratings & 3 Reviews",
    shortDesc:
      "This sleek 14KT rose gold pendant set with diamonds, is the perfect accessory for adding a touch of elegance to your evening outfit.",
    weight: "4.150000 gm",
    diamondWeight: "0.25",
    stoneDetail: "33135",
  },
];

const CompareProducts = () => {
  return (
    <div className="p-4 overflow-x-auto max-w-7xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Compare Products</h2>

      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            <th className="w-1/5"></th>
            {products.map((product) => (
              <th key={product.id} className="text-center px-4 py-2">
                <div className="relative w-full flex justify-center">
                  <img src={product.image} alt={product.name} className="h-24 object-cover rounded-md" />
                  <button className="absolute top-0 right-2 bg-white rounded-full text-sm px-2 py-1 shadow">✕</button>
                </div>
                <p className="mt-2 text-sm underline text-gray-800">{product.name}</p>
              </th>
            ))}
            <th className="w-1/5 text-center text-gray-400">Add a product</th>
          </tr>
        </thead>

        <tbody className="text-sm">
          <tr className="border-t">
            <td className="font-semibold p-2">Price</td>
            {products.map((product) => (
              <td key={product.id} className="text-center p-2">
                <p className="font-semibold text-lg">{product.price}</p>
                <p className="line-through text-gray-400 text-sm">{product.originalPrice}</p>
                <p className="text-red-500 text-sm">{product.discount}</p>
              </td>
            ))}
            <td></td>
          </tr>

          <tr className="border-t">
            <td className="font-semibold p-2">Ratings & Reviews</td>
            {products.map((product) => (
              <td key={product.id} className="text-center p-2">
                <p className="bg-orange-100 text-orange-600 rounded-md inline-block px-2 py-1 font-medium text-sm">
                  ★ {product.rating}
                </p>
                <p className="mt-1 text-gray-700">{product.reviews}</p>
              </td>
            ))}
            <td></td>
          </tr>

          <tr className="border-t">
            <td className="font-semibold p-2">Short Description</td>
            {products.map((product) => (
              <td key={product.id} className="p-2 text-justify text-gray-600">{product.shortDesc}</td>
            ))}
            <td></td>
          </tr>

          <tr className="border-t">
            <td className="font-semibold p-2">Weight</td>
            {products.map((product) => (
              <td key={product.id} className="text-center p-2">{product.weight}</td>
            ))}
            <td></td>
          </tr>

          <tr className="border-t">
            <td className="font-semibold p-2">Diamond Weight (ct)</td>
            {products.map((product) => (
              <td key={product.id} className="text-center p-2">{product.diamondWeight}</td>
            ))}
            <td></td>
          </tr>

          <tr className="border-t">
            <td className="font-semibold p-2">Stone Detail</td>
            {products.map((product) => (
              <td key={product.id} className="text-center p-2">{product.stoneDetail}</td>
            ))}
            <td></td>
          </tr>

          <tr className="border-t">
            <td className="font-semibold p-2"></td>
            {products.map((product) => (
              <td key={product.id} className="text-center p-4">
                <button className="bg-rose-400 hover:bg-rose-500 text-white px-4 py-2 rounded-md shadow">
                  ₹ BUY NOW
                </button>
              </td>
            ))}
            <td></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default CompareProducts;
