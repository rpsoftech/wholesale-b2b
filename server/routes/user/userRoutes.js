import { Router } from "express";
import {
  resetPassword,
  sendForgotPassword,
  logoutUser,
} from "../../controller/user/userController.js";

const router = Router();

router.post("/forget", sendForgotPassword);
router.patch("/reset", resetPassword);
router.post("/user/logout", logoutUser);

export default router;
