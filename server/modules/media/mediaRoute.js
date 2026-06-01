import { Router } from "express";
import multer from "multer";
import {
  requireAdmin,
  requirePermission,
} from "../../middleware/requireAdmin.js";
import { uploadMany, productsWithoutImages } from "./mediaController.js";
import {
  MEDIA_ALLOWED_MIME,
  MEDIA_MAX_FILE_BYTES,
  MEDIA_MAX_FILES,
} from "./mediaValidator.js";

const router = Router();

// In-memory upload — files are forwarded straight to the CDN, never to disk.
const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MEDIA_MAX_FILE_BYTES, files: MEDIA_MAX_FILES },
  fileFilter: (_req, file, cb) => {
    if (!MEDIA_ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error("Unsupported file type. Use JPG or PNG."));
    }
    cb(null, true);
  },
});

// Accept many files in one request under the `files` field. Translate Multer
// errors into clean 400s instead of a generic 500.
function handleUpload(req, res, next) {
  mediaUpload.array("files", MEDIA_MAX_FILES)(req, res, (err) => {
    if (!err) return next();
    const isSize = err.code === "LIMIT_FILE_SIZE";
    const isCount = err.code === "LIMIT_FILE_COUNT";
    res.status(400).json({
      success: false,
      message: isSize
        ? "Each file must be 10 MB or smaller."
        : isCount
        ? `Up to ${MEDIA_MAX_FILES} images per upload.`
        : err.message || "File upload failed",
    });
  });
}

router.use(requireAdmin);

router.get(
  "/products-without-images",
  requirePermission("CATALOGUE_VIEW"),
  productsWithoutImages
);

router.post(
  "/upload",
  requirePermission("CATALOGUE_UPDATE"),
  handleUpload,
  uploadMany
);

export default router;
