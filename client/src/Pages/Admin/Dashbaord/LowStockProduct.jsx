import React from 'react';

const products = [
  {
    id: 1,
    name: 'A1 Jewellery',
    desc: 'embeded',
    image: '/home/Related1.png',
    stock: 1,
  },
  {
    id: 2,
    name: 'A2 Jewellery',
    desc: 'embeded side on',
    image: '/home/Related2.png',
    stock: 0,
  },
  {
    id: 3,
    name: 'A3 Jewellery',
    desc: 'embeded side on',
    image: '/home/Related3.png',
    stock: 5,
  },
  {
    id: 4,
    name: 'A4 Jewellery',
    desc: 'embeded side on',
    image: '/home/Related4.png',
    stock: 2,
  },
  {
    id: 5,
    name: 'A5 Jewellery',
    desc: 'embeded side on',
    image: '/home/Related5.png',
    stock: 0,
  },
];

const LowStockProduct = () => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-md  ">
      <h2 className="text-lg font-semibold mb-4">Low Stock Product</h2>
      <ul className="space-y-4">
        {products.map((product) => (
          <li key={product.id} className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="w-12 h-12 rounded-lg object-cover"
              />
              <div>
                <p className="font-semibold text-sm text-[#242424]">{product.name}</p>
                <p className="text-sm font-semibold text-[#242424]">{product.desc}</p>
              </div>
            </div>
            <div>
              {product.stock > 0 ? (
                <span className="bg-[#fddfdc] text-black text-sm font-medium px-3 py-1 rounded-full">
                  {product.stock} left in stock
                </span>
              ) : (
                <span className="bg-[#f06c6c] text-white text-sm font-medium px-3 py-1 rounded-full">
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
