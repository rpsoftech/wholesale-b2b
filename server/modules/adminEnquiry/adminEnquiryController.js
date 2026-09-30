import { successResponse } from "../../utils/responseHandler.js";
import {
  listEnquiries,
  getEnquiry,
  updateStatus,
  assignEnquiry,
  setInternalNote,
  getStats,
  sendRetailerWhatsapp,
  listRetailerMessages,
} from "./adminEnquiryService.js";
import {
  listQuerySchema,
  idParamSchema,
  updateStatusSchema,
  assignSchema,
  internalNoteSchema,
  sendWhatsappSchema,
} from "./adminEnquiryValidator.js";

export async function list(req, res, next) {
  try {
    const query = listQuerySchema.parse(req.query);
    const data = await listEnquiries(query);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function stats(_req, res, next) {
  try {
    const data = await getStats();
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = await getEnquiry(id);
    return successResponse(res, 200, "OK", data);
  } catch (err) {
    next(err);
  }
}

export async function status(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = updateStatusSchema.parse(req.body);
    const data = await updateStatus(id, req.admin.id, body);
    return successResponse(res, 200, "Status updated", data);
  } catch (err) {
    next(err);
  }
}

export async function assign(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = assignSchema.parse(req.body);
    const data = await assignEnquiry(id, body);
    return successResponse(res, 200, "Assigned", data);
  } catch (err) {
    next(err);
  }
}

export async function note(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = internalNoteSchema.parse(req.body);
    const data = await setInternalNote(id, body);
    return successResponse(res, 200, "Note saved", data);
  } catch (err) {
    next(err);
  }
}

export async function whatsapp(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = sendWhatsappSchema.parse(req.body);
    const data = await sendRetailerWhatsapp(id, req.admin?.id, body);
    return successResponse(res, 200, "WhatsApp message sent", data);
  } catch (err) {
    next(err);
  }
}

export async function messages(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
    return successResponse(res, 200, "OK", await listRetailerMessages({ limit }));
  } catch (err) {
    next(err);
  }
}
