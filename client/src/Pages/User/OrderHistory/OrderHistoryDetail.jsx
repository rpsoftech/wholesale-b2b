import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getOrderById } from "../../../api/Admin/OrderApi";
import { useNavigate, useParams } from "react-router-dom";

const OrderHistoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [orderDetail, setOrderDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      setLoading(true);
      try {
        const response = await getOrderById(id);
        setOrderDetail(response.data.data);
      } catch (error) {
        console.log("Error fetching order details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id, navigate]);

  if (loading || !orderDetail) {
    return <div>Loading...</div>;
  }

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { weekday: 'short', day: 'numeric', month: 'short' };
    return date.toLocaleDateString('en-US', options);
  };

  // Create order steps from status history
  const orderSteps = orderDetail.OrderStatusHistory.map(status => ({
    label: status.status,
    date: formatDate(status.updatedAt),
    completed: true // Assuming all statuses in history are completed
  }));

  // Add current status if not in history
  if (!orderSteps.some(step => step.label === orderDetail.status)) {
    orderSteps.push({
      label: orderDetail.status,
      date: formatDate(orderDetail.updatedAt),
      completed: orderDetail.status === 'REFUNDED' // Only mark as completed if refunded
    });
  }

  const OrderStatusCard = () => {
    return (
      <Card className="p-6 shadow-md rounded-sm max-w-7xl mx-auto">
        <CardContent className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="w-full md:w-1/2 border-r-2">
            <h2 className="text-lg font-semibold mb-2">Delivery Address</h2>
            <p className="font-bold">{`${orderDetail.customer.firstName} ${orderDetail.customer.lastName}`}</p>
            <p className="text-sm mt-1 font-semibold">Shipping Address</p>
            <p className="text-sm">
              {`${orderDetail.address.houseNo}, ${orderDetail.address.street}, ${orderDetail.address.landMark}, ${orderDetail.address.city}, ${orderDetail.address.state}, ${orderDetail.address.country}`}
            </p>
            <p className="text-sm mt-2 font-semibold">
              Phone number - <span className="font-normal">{orderDetail.customer.phone}</span>
            </p>
          </div>

          {/* Right Section: Progress Tracker */}
          <div className="w-full md:w-1/2">
            <div className="flex items-center justify-between mb-3 relative">
              {orderSteps.map((step, index) => (
                <div key={index} className="text-center flex-1 relative">
                  {/* Dot */}
                  <div
                    className={`w-4 h-4 mx-auto rounded-full z-10 ${
                      step.completed ? "bg-green-600" : "bg-gray-300"
                    }`}
                  ></div>
                  {/* Line */}
                  {index < orderSteps.length - 1 && (
                    <div
                      className={`absolute top-2 left-1/2 w-full h-[2px] z-0 ${
                        orderSteps[index + 1].completed ? "bg-green-600" : "bg-gray-300"
                      }`}
                    ></div>
                  )}
                  {/* Labels */}
                  <div className="text-xs mt-1 text-gray-500">{step.label}</div>
                  <div className="text-xs text-gray-400">{step.date}</div>
                </div>
              ))}
            </div>

            {/* Status Message */}
            <p className="text-sm text-center mb-4 text-muted-foreground">
              {orderDetail.status === 'REFUNDED' 
                ? "Your refund has been processed." 
                : `Your order is currently ${orderDetail.status.toLowerCase()}.`}
            </p>

            {/* Buttons */}
            <div className="flex justify-end gap-4">
              {orderDetail.status !== 'REFUNDED' && (
                <>
                  <Button variant="outline">Cancel Order</Button>
                  <Button className="bg-[#D0886E] text-white hover:bg-[#c3785c]">
                    Modify Order
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const OrderDetailsCard = () => {
    return (
      <Card className="p-6 shadow-md rounded-sm max-w-7xl mx-auto">
        <CardContent className="flex flex-col md:flex-row gap-10">
          {/* Left: Order Items */}
          <div className="w-full flex flex-col gap-6 md:w-2/3">
            {orderDetail.orderItems.map((item, index) => (
              <div key={index} className="flex items-start gap-4">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="w-24 h-24 object-cover rounded-md border"
                />
                <div>
                  <h3 className="text-base font-medium">
                    {item.productName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Gross weight - {item.grossWeight}g
                  </p>
                  <p className="text-sm text-gray-500">Qty. - {item.quantity}</p>
                  <p className="text-sm text-gray-500">Size - {item.size}</p>
                  <p className="text-sm font-semibold mt-2">
                    Price - ₹ {item.priceAtPurchase.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Order Summary */}
          <div className="w-full md:w-1/3 border-l pl-6">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Status</span>
                <span className="font-medium">{orderDetail.status}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status</span>
                <span className="font-medium">
                  {orderDetail.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="font-medium">{orderDetail.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid At</span>
                <span className="font-medium">
                  {orderDetail.paymentHistory?.paidAt 
                    ? new Date(orderDetail.paymentHistory.paidAt).toLocaleString() 
                    : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹ {orderDetail.finalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>GST</span>
                <span>₹ {orderDetail.gstAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <span>- ₹ {orderDetail.discountAmount.toLocaleString()}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between text-base font-bold">
                <span>Total Amount</span>
                <span>₹ {orderDetail.finalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <main className="p-4 md:p-10 space-y-4">
      <OrderStatusCard />
      <OrderDetailsCard />
    </main>
  );
};

export default OrderHistoryDetail;