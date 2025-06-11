import { Router } from "express";
import { verifyEmail } from "../../utils/verifyEmail.js";
import {
  checkSession,
  customerLogin,
  customerRegister,
  fetchCustomer,
  getAllCustomers,
  updateCustomerController,
} from "../../controller/auth/customerController.js";
import { logoutUser } from "../../controller/user/userController.js";

const router = Router();

router.post("/register", customerRegister);
router.get("/fetch", fetchCustomer);
router.post("/login", customerLogin);
router.patch("/update", updateCustomerController);
router.get("/verifyemail", verifyEmail);
router.get("/check/session", checkSession);
router.post("/logout", logoutUser);
//admin access..............................
router.get("/fetch/all", getAllCustomers);

export default router;
