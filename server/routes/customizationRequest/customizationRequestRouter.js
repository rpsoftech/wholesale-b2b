import { Router } from "express";
import { upload } from "../../middleware/aws.file.stream.js";
import customizationRequestController from "../../controller/customizationRequest/customizationRequestController.js";

const router = Router();

router.get("/fetch", customizationRequestController.getCustomizationRequests);
router.get("/fetch/:id", customizationRequestController.getCustomizationRequestById);
router.post("/create", upload.any(), customizationRequestController.createCustomizationRequest);
router.patch("/update/:id", customizationRequestController.updateCustomizationRequest);
router.delete("/delete/:id", customizationRequestController.deleteCustomizationRequest);
router.patch("/update-status/:id", customizationRequestController.updateCustomizationRequestStatus);

export default router;