import React, { useState } from "react";
import { LuChevronsUpDown, LuChevronUp, LuChevronDown } from "react-icons/lu";

const orders = [
  {
    id: "#10234",
    customer: "Amaya Weller",
    product: "AI Rings",
    qty: 2,
    total: "₹10,000",
    status: "Shipped",
    image: "/home/Related1.png",
  },
  {
    id: "#10235",
    customer: "Sebastian Adams",
    product: "Customized Earring",
    qty: 1,
    total: "₹75,000",
    status: "Processing",
    image: "/home/Related2.png",
  },
  {
    id: "#10236",
    customer: "Suzanne Bright",
    product: "Custom Ring",
    qty: 1,
    total: "₹1,05,000",
    status: "Delivered",
    image: "/home/Related3.png",
  },
  {
    id: "#10237",
    customer: "Peter Howl",
    product: "Nose Pin",
    qty: 1,
    total: "₹60,000",
    status: "Pending",
    image: "/home/Related4.png",
  },
  {
    id: "#10238",
    customer: "Anita Singh",
    product: "Customized Rings",
    qty: 3,
    total: "₹90,000",
    status: "Shipped",
    image: "/home/Related5.png",
  },
];

const statusStyles = {
  Shipped: "bg-orange-100 text-orange-600",
  Processing: "bg-yellow-100 text-yellow-600",
  Delivered: "bg-green-100 text-green-700",
  Pending: "bg-red-100 text-red-600",
};

const RecentOrdersTable = () => {
  const [displayOrders, setDisplayOrders] = useState(orders);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "neutral",
  });

  const headerKeyMap = {
    No: "no", 
    "Order ID": "id",
    Customer: "customer",
    Product: "product",
    Qty: "qty",
    Total: "total",
    Status: "status",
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

      if (key === "Qty") {
        return direction === "ascending" ? aValue - bValue : bValue - aValue;
      }

      if (key === "Total") {
        const aNum = Number(aValue.replace(/[^0-9]/g, ""));
        const bNum = Number(bValue.replace(/[^0-9]/g, ""));
        return direction === "ascending" ? aNum - bNum : bNum - aNum;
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
    <div className=" mt-8 rounded-lg ">
      <h2 className="text-sm font-semibold mb-4">Recent Orders</h2>

      {/* Desktop Table View (hidden on mobile) */}
      <div className="hidden md:block overflow-x-auto shadow-md">
        <table className="table-auto w-full bg-white rounded-xl overflow-hidden text-sm">
          <thead>
            <tr className="bg-Lime text-black">
              {[
                "No",
                "Order ID",
                "Customer",
                "Product",
                "Qty",
                "Total",
                "Status",
              ].map((header) => (
                <th
                  key={header}
                  className="px-4 py-3 cursor-pointer hover:bg-lime-200"
                  onClick={() => requestSort(header)}
                >
                  <div className="flex items-center gap-1">
                    {header} {getSortIcon(header)}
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
                <td className="px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-medium">{order.id}</td>
                <td className="px-4 py-3">{order.customer}</td>
                <td className="px-4 py-3 flex items-center gap-2">
                  <img
                    src={order.image}
                    alt={order.product}
                    loading="lazy"
                    className="w-12 h-12 rounded object-cover"
                  />
                  {order.product}
                </td>
                <td className="px-4 py-3">{order.qty}</td>
                <td className="px-4 py-3 font-medium">{order.total}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      statusStyles[order.status]
                    }`}
                  >
                    <span className="w-2 h-2 bg-current rounded-full"></span>
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (shown on mobile) */}
      <div className="md:hidden space-y-3">
        {displayOrders.map((order, index) => (
          <div key={index} className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div className="font-medium">#{order.id}</div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                  statusStyles[order.status]
                }`}
              >
                <span className="w-2 h-2 bg-current rounded-full"></span>
                {order.status}
              </span>
            </div>

            <div className="flex items-center gap-2 mb-1">
              <span className="w-8 h-8 aspect-square">
                <img
                  src={order.image}
                  alt="Product Image"
                  loading="lazy"
                  className="rounded w-full h-full object-cover"
                />
              </span>
              <div>
                <div className="font-medium text-sm">{order.product}</div>
                <div className="text-xs text-gray-600">{order.customer}</div>
              </div>
            </div>

            <div className="flex justify-between mt-3 text-sm">
              <div>
                <span className="text-gray-500">Qty: </span>
                <span>{order.qty}</span>
              </div>
              <div>
                <span className="text-gray-500">Total: </span>
                <span className="font-medium">{order.total}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentOrdersTable;
