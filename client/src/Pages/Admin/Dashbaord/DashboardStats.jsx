import React from "react";
import { FaWallet, FaShoppingCart, FaUsers, FaBoxOpen } from "react-icons/fa";

const stats = [
  {
    title: "Total Earnings",
    value: "₹118,594",
    icon: <FaWallet className="text-md" />,
    bgColor: "bg-Lime",
  },
  {
    title: "Total Orders",
    value: "2,450",
    icon: <FaShoppingCart className="text-md" />,
    bgColor: "bg-white",
  },
  {
    title: "Total Customers",
    value: "361",
    icon: <FaUsers className="text-md" />,
    bgColor: "bg-white",
  },
  {
    title: "Product",
    value: "12,850",
    icon: <FaBoxOpen className="text-md" />,
    bgColor: "bg-white",
  },
];

const DashboardStats = () => {
  return (
    <div className="grid grid-cols-2 xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat, index) => (
        <div
          key={index}
          className={`p-3 sm:p-4 rounded-lg sm:rounded-xl shadow-sm flex flex-col gap-1 sm:gap-2 ${stat.bgColor}`}
        >
          <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-black">
            <span className="bg-white p-1 sm:p-2 rounded-full shadow-sm">
              {stat.icon}
            </span>
            {stat.title}
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-black">
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
