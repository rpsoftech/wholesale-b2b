import { successResponse } from "../../utils/responseHandler.js";
import {
  getBasket,
  addItem,
  updateItem,
  removeItem,
  clearBasket,
} from "./enquiryBasketService.js";
import {
  addItemSchema,
  updateItemSchema,
  itemIdParamSchema,
} from "./enquiryBasketValidator.js";

// All handlers run behind requireRetailer → req.retailer is always set.

export async function get(req, res, next) {
  try {
    const data = await getBasket(req.retailer.id);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function add(req, res, next) {
  try {
    const body = addItemSchema.parse(req.body);
    const item = await addItem(req.retailer.id, body);
    return successResponse(res, 201, "Added to basket", item);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const { id } = itemIdParamSchema.parse(req.params);
    const body = updateItemSchema.parse(req.body);
    const item = await updateItem(req.retailer.id, id, body);
    return successResponse(res, 200, "Basket item updated", item);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const { id } = itemIdParamSchema.parse(req.params);
    const result = await removeItem(req.retailer.id, id);
    return successResponse(res, 200, "Removed from basket", result);
  } catch (err) {
    next(err);
  }
}

export async function clear(req, res, next) {
  try {
    const result = await clearBasket(req.retailer.id);
    return successResponse(res, 200, "Basket cleared", result);
  } catch (err) {
    next(err);
  }
}
