import React, { useEffect, useState } from "react";
import { fetchOrdersByUser } from "../../../api/Public/publicApi";
import useAuth from "../../../Hooks/useAuth";
import ReviewDialog from "./ReviewDialog";
import { IoStar } from "react-icons/io5";

const OrderCard = ({ order }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getFirstProductImage = (orderItem) => {
    if (orderItem.productVariant?.productVariantImage?.length > 0) {
      return orderItem.productVariant.productVariantImage[0].imageUrl;
    }
    return "/placeholder-product.png"; // fallback image
  };

  const getPaymentStatusText = (status) => {
    switch (status) {
      case "SUCCESS":
        return "PAID";
      case "PENDING":
        return "PENDING";
      case "FAILED":
        return "FAILED";
      case "REFUNDED":
        return "REFUNDED";
      default:
        return status;
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "SUCCESS":
        return "text-green-600";
      case "PENDING":
        return "text-yellow-600";
      case "FAILED":
        return "text-red-600";
      case "REFUNDED":
        return "text-blue-600";
      default:
        return "text-gray-600";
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
      <div className="mx-auto border rounded shadow-sm bg-white text-[#1c1e22] mb-4">
        {/* Top Summary Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 py-3 border-b bg-[#F1EEEE] text-sm gap-4 sm:gap-0">
          <div>
            <p className="text-gray-500">ORDER PLACED</p>
            <p className="font-medium">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-gray-500">TOTAL</p>
            <p className="font-medium">₹{order.finalAmount.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-gray-500">SHIP TO</p>
            <p className="font-medium">
              {order.shippingAddress?.firstName || "Customer"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-gray-500">ORDER #{order.orderNumber}</p>
            <p className={`${getPaymentStatusColor(order.paymentStatus)} font-bold`}>
              {getPaymentStatusText(order.paymentStatus)}
            </p>
          </div>
        </div>

        {/* Product Items */}
        {order.orderItems.map((item, index) => (
          <div key={index} className="flex flex-col md:flex-row gap-4 p-4 border-b last:border-b-0">
            <img
              src={getFirstProductImage(item)}
              alt={item.productVariant?.productVariantTitle || "Product"}
              className="w-28 h-28 object-contain"
            />

            <div className="flex-1">
              <h2 className="font-semibold">
                {item.productVariant?.productVariantTitle}
              </h2>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-2">
                <div>
                  <div className="mt-2 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </div>
                  <div className="text-base font-semibold mt-1">
                    Price: ₹ {item.total.toFixed(2)}
                  </div>
                </div>

                {/* Rating */}
                {item.productVariant?.ProductReview?.length > 0 ? (
                  <div className="flex flex-col items-center gap-1 mt-3">
                    <div className="flex items-center gap-1">
                      {[...Array(item.productVariant.ProductReview[0]?.rating || 0)].map((_, i) => (
                        <svg
                          key={i}
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 fill-yellow-400 text-yellow-400"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 .587l3.668 7.431L24 9.748l-6 5.848L19.335 24 12 19.897 4.665 24 6 15.596 0 9.748l8.332-1.73z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">Your Review</span>
                  </div>
                ) : (
                  order.paymentStatus === "SUCCESS" && (
                    <div className="flex flex-col items-center gap-1 mt-3 text-gray-400">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 fill-current"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path d="M12 .587l3.668 7.431L24 9.748l-6 5.848L19.335 24 12 19.897 4.665 24 6 15.596 0 9.748l8.332-1.73z" />
                          </svg>
                        ))}
                      </div>
                      <button
                        className="text-xs text-gray-500 hover:text-gray-700"
                        onClick={() => handleReviewClick(item)}
                      >
                        Rate & Review
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        ))}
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
