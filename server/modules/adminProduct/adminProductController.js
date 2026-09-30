import { successResponse } from "../../utils/responseHandler.js";
import {
  listProducts,
  listProductImages,
  stats,
  updateProduct,
  bulkUpdateVisibility,
  listCategoryOptions,
  deleteProductImage,
  setPrimaryProductImage,
  reorderProductImages,
  bulkUpdatePublished,
} from "./adminProductService.js";
import {
  listQuerySchema,
  idParamSchema,
  updateProductSchema,
  bulkVisibilitySchema,
  imageParamSchema,
  reorderImagesSchema,
  bulkPublishSchema,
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

export async function categoryOptions(_req, res, next) {
  try {
    return successResponse(res, 200, "OK", await listCategoryOptions());
  } catch (err) {
    next(err);
  }
}

export async function removeImage(req, res, next) {
  try {
    const { id, imageId } = imageParamSchema.parse(req.params);
    return successResponse(res, 200, "Image removed", await deleteProductImage(id, imageId));
  } catch (err) {
    next(err);
  }
}

export async function makePrimary(req, res, next) {
  try {
    const { id, imageId } = imageParamSchema.parse(req.params);
    return successResponse(res, 200, "Primary image set", await setPrimaryProductImage(id, imageId));
  } catch (err) {
    next(err);
  }
}

export async function reorderImages(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const { ids } = reorderImagesSchema.parse(req.body);
    return successResponse(res, 200, "Order saved", await reorderProductImages(id, ids));
  } catch (err) {
    next(err);
  }
}

export async function bulkPublish(req, res, next) {
  try {
    const { ids, isActive } = bulkPublishSchema.parse(req.body);
    return successResponse(res, 200, isActive ? "Published" : "Unpublished", await bulkUpdatePublished(ids, isActive));
  } catch (err) {
    next(err);
  }
}
