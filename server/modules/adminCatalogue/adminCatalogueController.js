import { successResponse } from "../../utils/responseHandler.js";
import * as svc from "./adminCatalogueService.js";
import * as v from "./adminCatalogueValidator.js";

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

export const listCategories = wrap(async (_req, res) => successResponse(res, 200, "OK", await svc.listCategories()));
export const createCategory = wrap(async (req, res) =>
  successResponse(res, 201, "Category created", await svc.createCategory(v.categoryCreateSchema.parse(req.body)))
);
export const updateCategory = wrap(async (req, res) => {
  const { id } = v.idParamSchema.parse(req.params);
  successResponse(res, 200, "Category updated", await svc.updateCategory(id, v.categoryUpdateSchema.parse(req.body)));
});
export const deleteCategory = wrap(async (req, res) => {
  const { id } = v.idParamSchema.parse(req.params);
  successResponse(res, 200, "Category deleted", await svc.deleteCategory(id));
});

export const listCollections = wrap(async (_req, res) => successResponse(res, 200, "OK", await svc.listCollections()));
export const createCollection = wrap(async (req, res) =>
  successResponse(res, 201, "Collection created", await svc.createCollection(v.collectionCreateSchema.parse(req.body)))
);
export const updateCollection = wrap(async (req, res) => {
  const { id } = v.idParamSchema.parse(req.params);
  successResponse(res, 200, "Collection updated", await svc.updateCollection(id, v.collectionUpdateSchema.parse(req.body)));
});
export const deleteCollection = wrap(async (req, res) => {
  const { id } = v.idParamSchema.parse(req.params);
  successResponse(res, 200, "Collection deleted", await svc.deleteCollection(id));
});

export const listMasters = wrap(async (_req, res) => successResponse(res, 200, "OK", await svc.listMasters()));
export const createMaster = wrap(async (req, res) => {
  const { type } = v.masterParamSchema.parse(req.params);
  successResponse(res, 201, "Created", await svc.createMaster(type, v.masterCreateSchema.parse(req.body)));
});
export const updateMaster = wrap(async (req, res) => {
  const { type } = v.masterParamSchema.parse(req.params);
  const { id } = v.idParamSchema.parse(req.params);
  successResponse(res, 200, "Updated", await svc.updateMaster(type, id, v.masterUpdateSchema.parse(req.body)));
});
