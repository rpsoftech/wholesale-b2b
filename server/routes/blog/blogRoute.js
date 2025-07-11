import express from "express";
import blogController from "../../controller/blog/blogController.js";

const router = express.Router();

// CREATE
router.post("/create", blogController.createBlogPost);

// Public fetch blog..........................................
router.get("/public/fetch", blogController.getPublicFetchBlogs);

// admin access router........................................
router.get("/fetch/all", blogController.getAllBlogs);
router.get("/fetch/:id", blogController.getBlogById);
router.get("/category/:categorySlug", blogController.getBlogsByCategory);

// UPDATE
router.patch("/update/:id", blogController.updateBlogPost);

// DELETE
router.delete("/delete/:id", blogController.deleteBlogPost);
router.patch("/status/blog/:id", blogController.toggleBlogStatus);

export default router;
