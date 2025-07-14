import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getOrderById } from "../../../api/Admin/OrderApi";
import { toast } from "sonner";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { ArrowLeft, Package, CreditCard, User, MapPin, Hash, Currency, ShieldCheck, RefreshCw, CheckCircle, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const OrderDetail = () => {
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
        console.log("Order Details:", response);
        
      } catch (error) {
        toast.error("Failed to fetch order details");
        console.log("Error fetching order details:", error);
        navigate("/admin/orders");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id, navigate]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="secondary">Pending</Badge>;
      case "CONFIRMED":
        return <Badge className="bg-blue-500">Confirmed</Badge>;
      case "SHIPPED":
        return <Badge className="bg-purple-500">Shipped</Badge>;
      case "DELIVERED":
        return <Badge className="bg-green-500">Delivered</Badge>;
      case "CANCELLED":
        return <Badge variant="destructive">Cancelled</Badge>;
      case "RETURN_REQUESTED":
        return <Badge className="bg-orange-500">Return Requested</Badge>;
      case "RETURNED":
        return <Badge className="bg-amber-500">Returned</Badge>;
      case "REFUNDED":
        return <Badge className="bg-teal-500">Refunded</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getPaymentStatusBadge = (status) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="secondary">Pending</Badge>;
      case "SUCCESS":
        return <Badge className="bg-green-500">Success</Badge>;
      case "FAILED":
        return <Badge variant="destructive">Failed</Badge>;
      case "REFUNDED":
        return <Badge className="bg-teal-500">Refunded</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getPaymentMethodBadge = (method) => {
    switch (method) {
      case "RAZORPAY":
        return <Badge className="bg-indigo-500">Razorpay</Badge>;
      case "PAYPAL":
        return <Badge className="bg-blue-500">PayPal</Badge>;
      case "COD":
        return <Badge className="bg-gray-500">Cash on Delivery</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto  py-8">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!orderDetail) {
    return <div className="container mx-auto px-4 py-8">Order not found</div>;
  }

  return (
    <div className="container mx-auto  py-8">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Order Details</h1>
            <Badge
              variant="outline"
              className="bg-white rounded-full shadow-md border-none"
            >
              {orderDetail.orderNumber}
            </Badge>
          </div>
          <Button
            variant="edit"
            size="sm"
            className="rounded-full "
            onClick={() => navigate("/admin/orders")}
          >
            <ArrowLeft className="mr-2 h-4 w-4 " />
            Back to Orders
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  <CardTitle>Order Items</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Metal</TableHead>
                      <TableHead>Gemstone</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderDetail.orderItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {/* {item.productVariant.productVariantTitle} */}
                        </TableCell>
                        <TableCell>
                          {/* {item.productVariant.metalVariant
                            ? `${item.productVariant.metalVariant.metalType.name} ${item.productVariant.metalVariant.purityLabel}`
                            : "-"} */}
                        </TableCell>
                        <TableCell>
                          {/* {item.productVariant.gemstoneVariant
                            ? `${item.productVariant.gemstoneVariant.gemstoneType.name} ${item.productVariant.gemstoneVariant.clarity}`
                            : "-"} */}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.quantity}
                        </TableCell>
                        
                        <TableCell className="text-right">
                          ₹{item.total.toLocaleString("en-IN")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Payment History */}
           <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  <CardTitle>Payment Details</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Hash className="h-4 w-4" />
                        Transaction ID
                      </p>
                      <p className="font-medium">
                        {/* {orderDetail.paymentHistory[0].transactionId} */}
                        </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Currency className="h-4 w-4" />
                        Amount Paid
                      </p>
                      <p className="font-medium">
                        {/* ₹{orderDetail.paymentHistory[0].amountPaid.toLocaleString("en-IN")} {orderDetail.paymentHistory[0].currency} */}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" />
                        Payment Status
                      </p>
                      <div className="mt-1">
                        {/* {getPaymentStatusBadge(orderDetail.paymentHistory[0].status)} */}
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Payment Details */}
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <RefreshCw className="h-4 w-4" />
                        Attempt Number
                      </p>
                      {/* <p className="font-medium">{orderDetail.paymentHistory[0].attemptNumber}</p> */}
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Refund Status
                      </p>
                      <p className="font-medium">
                        {/* {orderDetail.paymentHistory[0].refunded ? (
                          <Badge className="bg-teal-500">Refunded</Badge>
                        ) : (
                          <Badge variant="secondary">Not Refunded</Badge>
                        )} */}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Paid At
                      </p>
                      <p className="font-medium">
                        {/* {format(new Date(orderDetail.paymentHistory[0].paidAt), "dd MMM yyyy, h:mm a")} */}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Gateway Response */}
                {/* {orderDetail.paymentHistory[0].gatewayResponse && ( */}
                  <div className="mt-6">
                    <h3 className="text-sm font-medium mb-2">Gateway Response</h3>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Razorpay Order ID</p>
                          <p className="font-medium text-sm">
                            {/* {orderDetail.paymentHistory[0].gatewayResponse.razorpay_order_id} */}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Razorpay Payment ID</p>
                          <p className="font-medium text-sm">
                            {/* {orderDetail.paymentHistory[0].gatewayResponse.razorpay_payment_id} */}
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-sm text-muted-foreground">Signature</p>
                          <p className="font-medium text-sm break-all">
                            {/* {orderDetail.paymentHistory[0].gatewayResponse.razorpay_signature} */}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                {/* )} */}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span>{getStatusBadge(orderDetail.status)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Payment Status
                  </span>
                  <span>
                    {getPaymentStatusBadge(orderDetail.paymentStatus)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Payment Method
                  </span>
                  <span>
                    {getPaymentMethodBadge(orderDetail.paymentMethod)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Transaction ID
                  </span>
                  <span className="font-medium text-end text-xs">
                    {orderDetail.transactionId}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Subtotal
                  </span>
                  <span>
                    ₹{orderDetail.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">GST</span>
                  <span>₹{orderDetail.gstAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Discount
                  </span>
                  <span>
                    -₹{orderDetail.discountAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>
                    ₹{orderDetail.finalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <span className="text-xs text-muted-foreground font-medium">
                  Ordered Time:{" "}
                  {format(
                    new Date(orderDetail.createdAt),
                    "dd MMM yyyy, h:mm a"
                  )}
                </span>
              </CardFooter>
            </Card>
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Information */}
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  <CardTitle>Customer Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium">
                    {orderDetail.customer.firstName}{" "}
                    {orderDetail.customer.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{orderDetail.customer.phone}</p>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  <CardTitle>Shipping Address</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium">
                    {orderDetail.address.houseNo}, {orderDetail.address.street}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {orderDetail.address.landMark}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {orderDetail.address.city}, {orderDetail.address.state} -{" "}
                    {orderDetail.address.postalCode}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {orderDetail.address.country}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
