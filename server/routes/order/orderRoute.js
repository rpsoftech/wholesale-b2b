import { Router } from "express";
import orderController from "../../controller/order/orderController.js";

const router = Router();

// public order api....................................................................
router.post("/create", orderController.createOrder);
router.get("/fetch/:orderId", orderController.getOrderById);
router.get("/user/:userId", orderController.getOrdersByUser);
router.patch("/update/:orderId/status", orderController.updateOrderStatus);
router.post("/pay/:orderId/payment", orderController.addPayment);
router.get("/fetch/:orderId/payments", orderController.getPayments);

export default router;
