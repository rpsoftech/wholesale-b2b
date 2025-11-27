import { Router } from "express";
import { verifyEmail } from "../../utils/verifyEmail.js";
import {
  checkSession,
  customerLogin,
  customerRegister,
  deleteCustomerController,
  fetchCustomer,
  getAllCustomers,
  resendLoginOtpController,
  updateCustomerController,
  updateUserStatus,
  verifyLoginOtp,
} from "../../controller/auth/customerController.js";
import {
  logoutAdmin,
  logoutUser,
} from "../../controller/user/userController.js";
import { upload } from "../../middleware/aws.file.stream.js";

const router = Router();

router.post("/register", customerRegister);
router.get("/fetch", fetchCustomer);
router.post("/login", customerLogin);
router.patch("/update", upload.any(), updateCustomerController);
router.get("/verifyemail", verifyEmail);
router.get("/check/session", checkSession);
router.post("/user/logout", logoutUser);
router.post("/admin/logout", logoutAdmin);
router.post('/verify-otp', verifyLoginOtp);
router.post('/resend-otp', resendLoginOtpController);

//admin access..............................
router.get("/fetch/all", getAllCustomers);
router.delete("/delete/:id", deleteCustomerController);

router.patch("/update/:id/status", updateUserStatus);


export default router;
