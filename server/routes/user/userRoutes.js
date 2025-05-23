import { Router } from "express";
import {
  resetPassword,
  sendForgotPassword,
  logoutUser,
} from "../../controller/user/userController.js";

const router = Router();

router.post("/forget/password", sendForgotPassword);
router.post("/reset/password", resetPassword);
router.post("/user/logout", logoutUser);

export default router;
