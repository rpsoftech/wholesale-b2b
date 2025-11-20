import { Router } from "express";
import returnPolicyController from "../../controller/returnPolicy/returnPolicyController.js";

const router = Router();

router.get("/fetch", returnPolicyController.getReturnPolicy);
router.get("/fetch/:id", returnPolicyController.getReturnPolicyById);
router.post("/create", returnPolicyController.createReturnPolicy);
router.patch("/update/:id", returnPolicyController.updateReturnPolicy);
router.delete("/delete/:id", returnPolicyController.deleteReturnPolicy);
router.patch("/toggle/:id", returnPolicyController.toggleReturnPolicy);

export default router;