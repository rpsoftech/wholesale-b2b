import React from 'react';

const LowStockProduct = ({ lowStock }) => {
  // Transform the provided product data to match the expected format
  const products = [
    {
      id: "85d89ef6-b173-4efe-8b3b-1fd74dda4b19",
      name: "Fancy Pink Solitaire Ring",
      image: "https://d1ulitffoosai1.cloudfront.net/jupi-files/Baby-Pink-color-diamond.jpg",
      stock: 1,
      price: 81113
    }
  ];

  // Format price with commas for better readability
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  return (
    <div className="bg-white p-3 sm:p-6 rounded-2xl shadow-md">
      <h2 className="text-lg md:text-md xl:text-lg font-semibold mb-4">Low Stock Product</h2>
      <ul className="space-y-4">
        {products.map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="w-12 h-12 rounded-lg object-cover"
              />
              <div>
                <p className="font-semibold text-xs lg:text-xs xl:text-sm text-[#242424]">{product.name}</p>
                <p className="text-xs lg:text-xs xl:text-sm font-semibold text-[#242424]">{product.desc}</p>
                <p className="text-xs lg:text-xs xl:text-sm text-[#242424]">₹{formatPrice(product.price)}</p>
              </div>
            </div>
            <div className='flex items-center gap-2 truncate pr-2'>
              {product.stock > 0 ? (
                <span className="bg-[#fddfdc] text-black text-xs lg:text-xs xl:text-sm font-medium px-3 py-1 rounded-full">
                  {product.stock} left in stock
                </span>
              ) : (
                <span className="bg-[#f06c6c] text-white text-xs lg:text-xs xl:text-sm font-medium px-3 py-1 rounded-full">
                  Out of Stock
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LowStockProduct;