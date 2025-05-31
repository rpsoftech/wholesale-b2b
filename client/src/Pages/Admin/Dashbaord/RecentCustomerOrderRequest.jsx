import React, { useState } from "react";
import { LuChevronsUpDown, LuChevronUp, LuChevronDown } from "react-icons/lu";

const orders = [
  {
    id: "#10234",
    customer: "Amaya Weller",
    number: 9876543210,
    email: "abc@gmail.com",
    jewelleryType: "Jewellery A1",
    metalType: "Gold",
    purity: "18kt",
  },
  {
    id: "#10235",
    customer: "Sebastian Adams",
    number: 9876543210,
    email: "bcd@gmail.com",
    jewelleryType: "Jewellery A34",
    metalType: "Silver",
    purity: "20kt",
  },
  {
    id: "#10236",
    customer: "Suzanne Bright",
    number: 9876543210,
    email: "cde@gmail.com",
    jewelleryType: "Jewellery A64",
    metalType: "Platinum",
    purity: "18kt",
  },
  {
    id: "#10237",
    customer: "Peter Howl",
    number: 9875432105,
    email: "def@gmail.com",
    jewelleryType: "Jewellery A3",
    metalType: "Gold",
    purity: "24kt",
  },
  {
    id: "#10238",
    customer: "Anita Singh",
    number: 9876540321,
    email: "efg@gmail.com",
    jewelleryType: "Jewellery A3",
    metalType: "Gold",
    purity: "18kt",
  },
];

const RecentCustomerOrderRequest = () => {
  const [displayOrders, setDisplayOrders] = useState(orders);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "neutral",
  });

  const headerKeyMap = {
    No: "no",
    "Order ID": "id",
    Customer: "customer",
    "Contact No.": "number",
    Email: "email",
    "Jewellery Type": "jewelleryType",
    "Metal Type": "metalType",
    Purity: "purity",
  };

  const requestSort = (key) => {
    const objectKey = headerKeyMap[key];

    let direction = "ascending";
    if (sortConfig.key === key) {
      if (sortConfig.direction === "ascending") {
        direction = "descending";
      } else if (sortConfig.direction === "descending") {
        direction = "neutral";
      }
    }

    setSortConfig({ key, direction });

    if (direction === "neutral") {
      setDisplayOrders(orders);
      return;
    }

    const sorted = [...orders].sort((a, b) => {
      if (key === "No") {
        const aIndex = orders.indexOf(a);
        const bIndex = orders.indexOf(b);
        return direction === "ascending" ? aIndex - bIndex : bIndex - aIndex;
      }

      const aValue = a[objectKey];
      const bValue = b[objectKey];

      if (typeof aValue === "number" && typeof bValue === "number") {
        return direction === "ascending" ? aValue - bValue : bValue - aValue;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return direction === "ascending"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return 0;
    });

    setDisplayOrders(sorted);
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <LuChevronsUpDown className="ml-1" size={16} />;
    }
    switch (sortConfig.direction) {
      case "ascending":
        return <LuChevronUp className="ml-1" size={16} />;
      case "descending":
        return <LuChevronDown className="ml-1" size={16} />;
      default:
        return <LuChevronsUpDown className="ml-1" size={16} />;
    }
  };

  return (
    <div className="bg-[#eef7fa] mt-8 rounded-lg shadow-md ">
      <h2 className="text-sm font-semibold mb-4 ">
        Recent Custom Orders Requests
      </h2>

      <div className="overflow-x-auto hidden md:block">
        <table className="min-w-full bg-white rounded-xl text-sm">
          <thead>
            <tr className="bg-Lime text-black">
              {[
                "Order ID",
                "Customer",
                "Contact No.",
                "Email",
                "Jewellery Type",
                "Metal Type",
                "Purity",
              ].map((header) => (
                <th
                  key={header}
                  className="px-2 py-3 cursor-pointer hover:bg-lime-200 whitespace-nowrap"
                  onClick={() => requestSort(header)}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-xs sm:text-sm">{header}</span>
                    {getSortIcon(header)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayOrders.map((order, index) => (
              <tr
                key={index}
                className="border-b last:border-b-0 hover:bg-gray-50"
              >
                <td className="px-2 py-3 font-medium whitespace-nowrap">
                  {order.id}
                </td>
                <td className="px-2 py-3 whitespace-nowrap">
                  {order.customer}
                </td>
                <td className="px-2 py-3 whitespace-nowrap">{order.number}</td>
                <td className="px-2 py-3 whitespace-nowrap text-xs sm:text-sm">
                  {order.email}
                </td>
                <td className="px-2 py-3 whitespace-nowrap">
                  {order.jewelleryType}
                </td>
                <td className="px-2 py-3 whitespace-nowrap">
                  {order.metalType}
                </td>
                <td className="px-2 py-3 whitespace-nowrap">{order.purity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="block md:hidden space-y-3 px-2">
        {displayOrders.map((order, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            {/* Header with Order ID and status indicator */}
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-bold text-gray-900">{order.customer}</h3>
                <p className="text-xs text-gray-500">Order: {order.id}</p>
              </div>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                Pending
              </span>
            </div>

            {/* Main content in two columns */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Contact</p>
                  <p className="text-gray-800">{order.number}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Jewellery</p>
                  <p className="text-gray-800">{order.jewelleryType}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Email</p>
                  <p className="text-gray-800 truncate">{order.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Metal</p>
                  <p className="text-gray-800">
                    {order.metalType} ({order.purity})
                  </p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentCustomerOrderRequest;
