import { Router } from "express";
import multer from "multer";
import { requireRetailer } from "../../middleware/requireRetailer.js";
import { upload as uploadCtrl, submit, status, viewFile } from "./retailerKycController.js";
import {
  KYC_ALLOWED_MIME,
  KYC_MAX_FILE_BYTES,
} from "./retailerKycValidator.js";
import { KYC_DOC_TYPES } from "../../utils/retailerPublic.js";

const router = Router();

// In-memory upload — files are forwarded straight to the rpgold CDN, never to disk.
const kycUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: KYC_MAX_FILE_BYTES, files: KYC_DOC_TYPES.length },
  fileFilter: (_req, file, cb) => {
    if (!KYC_ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error("Unsupported file type. Use JPG, PNG, WEBP or PDF."));
    }
    cb(null, true);
  },
});

const kycFields = KYC_DOC_TYPES.map((type) => ({ name: type, maxCount: 1 }));

// Translate Multer errors into clean 400s instead of a generic 500.
function handleUpload(req, res, next) {
  kycUpload.fields(kycFields)(req, res, (err) => {
    if (!err) return next();
    const isSize = err.code === "LIMIT_FILE_SIZE";
    res.status(400).json({
      success: false,
      message: isSize
        ? "Each file must be 5 MB or smaller."
        : err.message || "File upload failed",
    });
  });
}

router.use(requireRetailer);

router.get("/", status);
router.post("/upload", handleUpload, uploadCtrl);
router.post("/submit", submit);
// Owner-only view — the retailer id comes from the session, never the URL.
router.get("/documents/:type/file", viewFile);

export default router;
