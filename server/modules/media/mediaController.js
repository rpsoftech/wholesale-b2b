import path from "path";
import { successResponse } from "../../utils/responseHandler.js";
import { AppError } from "../../utils/appError.js";
import { getIO } from "../../config/socket.js";
import {
  uploadToCdn,
  saveImagesForSku,
  listProductsWithoutImages,
} from "./mediaService.js";
import {
  uploadMetaSchema,
  productsQuerySchema,
  MEDIA_ALLOWED_MIME,
} from "./mediaValidator.js";

const slug = (s) =>
  String(s)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Decide the CDN filename for one file:
//   client-supplied multipart name → SKU-<n> → original name.
function resolveName(file, sku, index) {
  const original = file.originalname || "";
  // The client already labels files like RP-RNG-001-1.jpg via the multipart
  // filename — honour it as long as it isn't a bare/default name.
  if (original && original !== "blob") return original;
  const ext = path.extname(original) || ".jpg";
  return sku ? `${slug(sku)}-${index + 1}${ext}` : original;
}

export async function productsWithoutImages(req, res, next) {
  try {
    const query = productsQuerySchema.parse(req.query);
    const data = await listProductsWithoutImages(query);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function uploadMany(req, res, next) {
  try {
    const files = req.files || [];
    if (!files.length) throw new AppError("No files provided", 400);

    const { sku } = uploadMetaSchema.parse(req.body || {});

    // Live progress: emit to the requesting client's socket as each file is
    // forwarded to the CDN (the slow phase the browser can't see otherwise).
    const total = files.length;
    const socketId = req.body?.socketId;
    const io = getIO();
    const emit = (payload) => {
      if (io && socketId)
        io.to(socketId).emit("media:progress", { total, ...payload });
    };

    // Forward each file to the CDN in ONE backend request. A single file
    // failing does not abort the rest — its error is reported per-file.
    const results = [];
    for (let i = 0; i < total; i++) {
      const file = files[i];
      const filename = resolveName(file, sku, i);
      emit({ index: i, filename, status: "uploading" });
      if (!MEDIA_ALLOWED_MIME.includes(file.mimetype)) {
        results.push({ filename, ok: false, error: "Unsupported file type" });
        emit({ index: i, filename, status: "error", error: "Unsupported file type" });
        continue;
      }
      try {
        const { url } = await uploadToCdn(file, filename);
        results.push({ filename, url, ok: true });
        emit({ index: i, filename, status: "done", url });
      } catch (err) {
        const error = err.message || "Upload failed";
        results.push({ filename, ok: false, error });
        emit({ index: i, filename, status: "error", error });
      }
    }

    const uploaded = results.filter((r) => r.ok).length;
    const failed = results.length - uploaded;

    // Save the successful URLs against the product/variant that owns this SKU.
    let saved = { linkedTo: null, count: 0 };
    if (sku && uploaded) {
      const urls = results.filter((r) => r.ok).map((r) => r.url);
      saved = await saveImagesForSku(sku, urls);
    }

    return successResponse(
      res,
      201,
      `${uploaded} of ${results.length} uploaded`,
      { results, uploaded, failed, saved }
    );
  } catch (err) {
    next(err);
  }
}
