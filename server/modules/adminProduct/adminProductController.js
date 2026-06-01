import { successResponse } from "../../utils/responseHandler.js";
import {
  listProducts,
  listProductImages,
  stats,
  updateProduct,
  bulkUpdateVisibility,
} from "./adminProductService.js";
import {
  listQuerySchema,
  idParamSchema,
  updateProductSchema,
  bulkVisibilitySchema,
} from "./adminProductValidator.js";

export async function list(req, res, next) {
  try {
    const query = listQuerySchema.parse(req.query);
    const data = await listProducts(query);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function images(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = await listProductImages(id);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function statsHandler(_req, res, next) {
  try {
    const data = await stats();
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = updateProductSchema.parse(req.body);
    const data = await updateProduct(id, body);
    return successResponse(res, 200, "Product updated", data);
  } catch (err) {
    next(err);
  }
}

export async function bulkVisibility(req, res, next) {
  try {
    const body = bulkVisibilitySchema.parse(req.body);
    const data = await bulkUpdateVisibility(body.ids, body.visibility);
    return successResponse(res, 200, "Visibility updated", data);
  } catch (err) {
    next(err);
  }
}
