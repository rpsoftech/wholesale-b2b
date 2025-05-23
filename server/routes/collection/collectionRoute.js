import { Router } from "express";
import collectionController from "../../controller/collection/collectionController.js";

const router = Router();

router.get("/fetch", collectionController.getCollection);
router.get("/fetch/:id", collectionController.getCollectionById);
router.post("/create", collectionController.createCollection);
router.patch("/update/:id", collectionController.updateCollection);
router.delete("/delete/:id", collectionController.deleteCollection);

export default router;
