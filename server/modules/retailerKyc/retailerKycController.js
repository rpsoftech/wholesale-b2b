import { successResponse } from "../../utils/responseHandler.js";
import { AppError } from "../../utils/appError.js";
import {
  uploadKycDocuments,
  submitKyc,
  getKycStatus,
  getOwnKycDocument,
} from "./retailerKycService.js";
import { sendKycFile } from "../../utils/kycFiles.js";
import { KYC_ALLOWED_MIME } from "./retailerKycValidator.js";
import { KYC_DOC_TYPES } from "../../utils/retailerPublic.js";

export async function upload(req, res, next) {
  try {
    // multer .fields() → req.files = { GST_CERTIFICATE: [file], ... }
    const filesByType = {};
    for (const type of KYC_DOC_TYPES) {
      const file = req.files?.[type]?.[0];
      if (!file) continue;
      if (!KYC_ALLOWED_MIME.includes(file.mimetype)) {
        throw new AppError(
          `Unsupported file type for ${type}. Use JPG, PNG, WEBP or PDF.`,
          400
        );
      }
      filesByType[type] = file;
    }

    const result = await uploadKycDocuments(req.retailer.id, filesByType);
    return successResponse(res, 200, "Documents uploaded", result);
  } catch (err) {
    next(err);
  }
}

export async function submit(req, res, next) {
  try {
    const result = await submitKyc(req.retailer.id);
    return successResponse(
      res,
      200,
      "KYC submitted. Your account is pending approval.",
      result
    );
  } catch (err) {
    next(err);
  }
}

export async function status(req, res, next) {
  try {
    const result = await getKycStatus(req.retailer.id);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

/** Stream one of the signed-in retailer's own KYC documents. */
export async function viewFile(req, res, next) {
  try {
    const doc = await getOwnKycDocument(req.retailer.id, req.params.type);
    return await sendKycFile(res, doc);
  } catch (err) {
    next(err);
  }
}
