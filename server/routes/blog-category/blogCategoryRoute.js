import express from "express";
import categoryController from "../../controller/blog-category/blogCategoryController.js";
const router = express.Router();

router.post("/create", categoryController.createCategory);
router.get("/fetch/all", categoryController.getAllCategories);
router.get("/fetch/:id", categoryController.getCategoryById);
router.patch("/update/:id", categoryController.updateCategory);
router.delete("/delete/:id", categoryController.deleteCategory);
router.patch("/status/:id", categoryController.toggleCategoryStatus);

export default router;
