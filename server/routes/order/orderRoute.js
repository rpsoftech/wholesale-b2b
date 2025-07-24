import { Router } from "express";
import orderController from "../../controller/order/orderController.js";
import { isAdmin } from "../../middleware/isAdmin.js";

const router = Router();

//admin fetch order api.................................................................
router.get("/admin/fetch", orderController.fetchAdminAllOrder);
// public order api....................................................................
router.post("/create", orderController.createOrder);
router.get("/fetch/:orderId", orderController.getOrderById);
router.get("/user/all", orderController.getOrdersByUser);
router.patch("/update/:orderId/status", orderController.updateOrderStatus);
router.post("/pay/:orderId/payment", orderController.addPayment);
router.get("/fetch/:orderId/payments", orderController.getPayments);

router.get("/customer/track/:orderNumber", orderController.trackCustomerOrder);
router.post("/customer/cancel/:orderId", orderController.customerSingleOrderCancel);


//  private----for admin
router.get("/sales-report",isAdmin,orderController.orderSalesReport)
router.get("/order-report",isAdmin,orderController.orderReport)

export default router;
