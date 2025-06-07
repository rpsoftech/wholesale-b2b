import React from 'react';

const OrderCard = ({ status, date, image, title, total, payment }) => {
  return (
    <div className="border-b border-brown pb-4 mb-4">
      <div className="flex justify-between items-center mb-2">
        <div>
          <p className="font-semibold text-sm">{status}</p>
          <p className="text-xs text-gray-400">On {date}</p>
        </div>
        <span className="text-sm font-medium text-gray-800">{payment}</span>
      </div>

      <div className="flex gap-4">
        <img src={image} loading="lazy" alt="product" className="w-24 h-24 object-contain" />
        <div className="flex flex-col justify-between">
          <p className="text-sm text-gray-800 max-w-md" >
            {title}
          </p>
          <p className="text-sm font-semibold mt-2">Total: <span className="text-black">₹ {total}</span></p>
        </div>
      </div>

      <div className="flex items-center gap-1 mt-4 text-gray-400">
        {[...Array(5)].map((_, i) => (
          <svg key={i} className="w-5 h-5 fill-gray-300" viewBox="0 0 24 24">
            <path d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.782 1.4 8.173L12 18.896l-7.334 3.86 1.4-8.173L.132 9.211l8.2-1.193z" />
          </svg>
        ))}
        <span className="ml-2 text-sm">Rate & Review</span>
      </div>
    </div>
  );
};

export default function OrderHistory() {
  const orders = [
    {
      status: 'Delivered',
      date: 'Sun, 01 Dec',
      image: '/home/Related1.png', 
      title: 'MIYZA IGI Certified Lab-Grown 1 Carat (0.50 Carat Each x 2pcs) Diamond Earrings in 14K Hallmark Gold',
      total: '55,916.00',
      payment: 'Paid',
    },
    {
      status: 'Delivered',
      date: 'Sun, 01 Dec',
      image: '/home/Related2.png',
      title: 'MIYZA IGI Certified Lab-Grown 1 Carat (0.50 Carat Each x 2pcs) Diamond Earrings in 14K Hallmark Gold',
      total: '55,916.00',
      payment: 'Paid',
    }
  ];

  return (
    <div className="max-w-4xl ">
      <div className="flex justify-between items-center mb-4 border-b border-brown pb-4">
        <h2 className="text-lg font-medium">Orders</h2>
        <button className="bg-[#c98d73] text-white text-sm px-4 py-2 ">
          Delivered 
        </button>
      </div>

      {orders.map((order, idx) => (
        <OrderCard key={idx} {...order} />
      ))}
    </div>
  );
}
