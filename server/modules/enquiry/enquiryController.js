import { successResponse } from "../../utils/responseHandler.js";
import {
  listEnquiries,
  getEnquiry,
  createEnquiryFromBasket,
} from "./enquiryService.js";
import {
  listQuerySchema,
  idParamSchema,
  createEnquirySchema,
} from "./enquiryValidator.js";

// Routes mount behind requireRetailer → req.retailer is always set.

export async function list(req, res, next) {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await listEnquiries(req.retailer.id, query);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await getEnquiry(req.retailer.id, id);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const body = createEnquirySchema.parse(req.body || {});
    const result = await createEnquiryFromBasket(req.retailer, body);
    return successResponse(res, 201, "Enquiry submitted", result);
  } catch (err) {
    next(err);
  }
}
