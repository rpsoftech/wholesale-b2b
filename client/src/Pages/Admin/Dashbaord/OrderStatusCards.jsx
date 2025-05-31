import React from "react";
import { FaWallet, FaCogs, FaClipboardCheck, FaBan, FaUndo } from "react-icons/fa";

const orderStats = [
  {
    title: "Pending Orders",
    value: 594,
    icon: <FaWallet className="text-md" />,
  },
  {
    title: "In Process Orders",
    value: 450,
    icon: <FaCogs className="text-md" />,
  },
  {
    title: "Completed Orders",
    value: 361,
    icon: <FaClipboardCheck className="text-md" />,
  },
  {
    title: "Cancelled Orders",
    value: 50,
    icon: <FaBan className="text-md" />,
  },
  {
    title: "Refund Requests",
    value: 94,
    icon: <FaUndo className="text-md" />,
  },
];

const OrderStatusCards = () => {
  return (
    <div className="mt-8">
      <h2 className="text-sm font-semibold text-black  mb-4">Order Status</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {orderStats.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-2"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-black">
              <span className="bg-gray-100 p-2 rounded-full shadow-sm">
                {item.icon}
              </span>
              {item.title}
            </div>
            <div className="text-2xl font-bold text-black">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderStatusCards;
