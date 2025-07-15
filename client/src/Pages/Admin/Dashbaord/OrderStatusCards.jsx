import React from "react";
import {
  FaWallet,
  FaCogs,
  FaClipboardCheck,
  FaBan,
  FaUndo,
} from "react-icons/fa";

const OrderStatusCards = ({
  loading,
  pendingOrder,
  refundedOrder,
  completedOrder,
}) => {
  const orderStats = [
    {
      title: "Pending Orders",
      value: loading ? "..." : pendingOrder || 0,
      icon: <FaWallet className="text-md" />,
    },
    // {
    //   title: "In Process Orders",
    //   value: loading ? "..." : orders || 0,
    //   icon: <FaCogs className="text-md" />,
    // },
    {
      title: "Completed Orders",
      value: loading ? "..." : completedOrder || 0,
      icon: <FaClipboardCheck className="text-md" />,
    },
    // {
    //   title: "Cancelled Orders",
    //   value: loading ? "..." : orders || 0,
    //   icon: <FaBan className="text-md" />,
    // },
    {
      title: "Refund Requests",
      value: loading ? "..." : refundedOrder || 0,
      icon: <FaUndo className="text-md" />,
    },
  ];

  return (
    <div className="mt-8">
      <h2 className="text-sm font-semibold text-black  mb-4">Order Status</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {orderStats.map((item, index) => (
          <div
            key={index}
            className="bg-white hover:bg-[#CCFE8C] cp hover:scale-105 transition-all duration-300 ease-in-out rounded-xl shadow-sm p-4 flex flex-col gap-2"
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
