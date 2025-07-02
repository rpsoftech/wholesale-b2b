import React, { useEffect, useState } from "react";
import { fetchOrdersByUser } from "../../../api/Public/publicApi";
import useAuth from "../../../Hooks/useAuth";
import ReviewDialog from "./ReviewDialog";
import { IoStar } from "react-icons/io5";

const OrderCard = ({ order }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getFirstProductImage = (orderItem) => {
    if (orderItem.productVariant?.productVariantImage?.length > 0) {
      return orderItem.productVariant.productVariantImage[0].imageUrl;
    }
    return "/placeholder-product.png"; // fallback image
  };

  const getPaymentStatusBadge = (status) => {
    const baseClasses = "text-xs font-medium px-2 py-1 rounded-full";

    switch (status) {
      case "SUCCESS":
        return (
          <span className={`${baseClasses} bg-green-100 text-green-800`}>
            Paid
          </span>
        );
      case "PENDING":
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>
            Pending
          </span>
        );
      case "FAILED":
        return (
          <span className={`${baseClasses} bg-red-100 text-red-800`}>
            Failed
          </span>
        );
      case "REFUNDED":
        return (
          <span className={`${baseClasses} bg-blue-100 text-blue-800`}>
            Refunded
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} bg-gray-100 text-gray-800`}>
            {status}
          </span>
        );
    }
  };

  const getOrderStatusBadge = (status) => {
    const baseClasses = "text-xs font-medium px-2 py-1 rounded-full";

    switch (status) {
      case "PENDING":
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>
            Pending
          </span>
        );
      case "CONFIRMED":
        return (
          <span className={`${baseClasses} bg-blue-100 text-blue-800`}>
            Confirmed
          </span>
        );
      case "SHIPPED":
        return (
          <span className={`${baseClasses} bg-purple-100 text-purple-800`}>
            Shipped
          </span>
        );
      case "DELIVERED":
        return (
          <span className={`${baseClasses} bg-green-100 text-green-800`}>
            Delivered
          </span>
        );
      case "CANCELLED":
        return (
          <span className={`${baseClasses} bg-red-100 text-red-800`}>
            Cancelled
          </span>
        );
      case "RETURN_REQUESTED":
        return (
          <span className={`${baseClasses} bg-orange-100 text-orange-800`}>
            Return Requested
          </span>
        );
      case "RETURNED":
        return (
          <span className={`${baseClasses} bg-indigo-100 text-indigo-800`}>
            Returned
          </span>
        );
      case "REFUNDED":
        return (
          <span className={`${baseClasses} bg-teal-100 text-teal-800`}>
            Refunded
          </span>
        );
      default:
        return (
          <span className={`${baseClasses} bg-gray-100 text-gray-800`}>
            {status}
          </span>
        );
    }
  };
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [selectedOrderItem, setSelectedOrderItem] = useState(null);

  const handleReviewClick = (orderItem) => {
    setSelectedOrderItem(orderItem);
    setIsReviewDialogOpen(true);
  };

  return (
    <>
      <div className="border-b border-brown pb-4 mb-4">
        <div className="flex justify-between items-center mb-2">
          <div>
            <div className="flex items-center flex-col sm:flex-row gap-2">
              <p className="font-semibold text-sm">{order.orderNumber}</p>
              {getOrderStatusBadge(order.status)}
            </div>
            <p className="text-xs text-gray-400">
              On {formatDate(order.createdAt)}
            </p>
          </div>
          {getPaymentStatusBadge(order.paymentStatus)}
        </div>

        {order.orderItems.map((item, index) => (
          <div key={index} className="flex gap-4 mb-4">
            <img
              src={getFirstProductImage(item)}
              loading="lazy"
              alt="product"
              className="w-24 h-24 object-contain"
            />

            <div className="flex flex-col justify-between w-full">
              <p className="text-sm text-gray-800 max-w-md">
                {item.productVariant?.productVariantTitle}
              </p>

              <div className="flex flex-row justify-between items-end w-full">
                <div>
                  <p className="text-sm font-semibold mt-2">
                    Quantity:{" "}
                    <span className="text-black">{item.quantity}</span>
                  </p>
                  <p className="text-sm font-semibold">
                    Price: <span className="text-black">₹ {item.total}</span>
                  </p>
                </div>

                {/* Review Section */}
                {item.productVariant?.ProductReview?.length > 0 ? (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    {[
                      ...Array(
                        item.productVariant.ProductReview[0]?.rating || 0
                      ),
                    ].map((_, idx) => (
                      <IoStar
                        key={idx}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                ) : (
                  
                  order.paymentStatus === "SUCCESS" && (
                  <button
                    className="bg-[#c98d73] text-white text-xs px-4 py-2"
                    onClick={() => handleReviewClick(item)}
                  >
                    Write a Review
                  </button>
                  )
                )}
              </div>
            </div>
          </div>
        ))}

        <div className="flex justify-between items-center mt-4">
          <p className="text-sm font-semibold">
            Order Total:{" "}
            <span className="text-black">₹ {order.finalAmount}</span>
          </p>

          {/* {order.orderItems.map((item, index) => (
            <div key={index} className="flex gap-4 mb-4">
              {order.paymentStatus === "SUCCESS" &&
                order.status === "DELIVERED" && (
                  <button
                    className="bg-[#c98d73] text-white text-sm px-4 py-2"
                    onClick={() => handleReviewClick(item)}
                  >
                    Write a Review
                  </button>
                )}
            </div>
          ))} */}
        </div>
      </div>

      {selectedOrderItem && (
        <ReviewDialog
          open={isReviewDialogOpen}
          onOpenChange={setIsReviewDialogOpen}
          orderItemId={selectedOrderItem.id}
          customerId={order.customerId}
          productVariantId={selectedOrderItem.productVariantId}
        />
      )}
    </>
  );
};

export default function OrderHistory() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [orderHistory, setOrderHistory] = useState([]);
  const [filter, setFilter] = useState("ALL");

  const orderStatusOptions = [
    { value: "ALL", label: "All Orders" },
    { value: "PENDING", label: "Pending" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "SHIPPED", label: "Shipped" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "RETURN_REQUESTED", label: "Return Requested" },
    { value: "RETURNED", label: "Returned" },
    { value: "REFUNDED", label: "Refunded" },
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchOrdersByUser(user?.id);
      setOrderHistory(response.data.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredOrders = orderHistory.filter((order) => {
    if (filter === "ALL") return true;
    return order.status === filter;
  });

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-4 border-b border-brown pb-4">
        <h2 className="text-lg font-medium">Orders</h2>
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="appearance-none bg-white border border-gray-300 rounded-md pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c98d73] focus:border-[#c98d73]"
          >
            {orderStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg
              className="fill-current h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p>Loading orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex justify-center items-center h-64">
          <p>No orders found for this status</p>
        </div>
      ) : (
        filteredOrders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))
      )}
    </div>
  );
}
