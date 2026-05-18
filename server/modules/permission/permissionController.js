import { successResponse } from "../../utils/responseHandler.js";
import {
  seedPermissions,
  listPermissions,
  listRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  setRolePermissions,
} from "./permissionService.js";
import {
  createRoleSchema,
  updateRoleSchema,
  setRolePermissionsSchema,
  listRolesQuerySchema,
  idParamSchema,
} from "./permissionValidator.js";

// ----- Permissions -----

export async function seed(req, res, next) {
  try {
    const result = await seedPermissions();
    return successResponse(res, 200, "Permissions seeded", result);
  } catch (err) {
    next(err);
  }
}

export async function getAllPermissions(req, res, next) {
  try {
    const result = await listPermissions();
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

// ----- Roles -----

export async function getAllRoles(req, res, next) {
  try {
    const query = listRolesQuerySchema.parse(req.query);
    const result = await listRoles(query);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function getOneRole(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await getRole(id);
    return successResponse(res, 200, "OK", result);
  } catch (err) {
    next(err);
  }
}

export async function createOne(req, res, next) {
  try {
    const data = createRoleSchema.parse(req.body);
    const result = await createRole(data);
    return successResponse(res, 201, "Role created", result);
  } catch (err) {
    next(err);
  }
}

export async function updateOne(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const data = updateRoleSchema.parse(req.body);
    const result = await updateRole(id, data);
    return successResponse(res, 200, "Role updated", result);
  } catch (err) {
    next(err);
  }
}

export async function deleteOne(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const result = await deleteRole(id);
    return successResponse(res, 200, "Role deleted", result);
  } catch (err) {
    next(err);
  }
}

export async function setPermissionsOnRole(req, res, next) {
  try {
    const { id } = idParamSchema.parse(req.params);
    const { permissionIds } = setRolePermissionsSchema.parse(req.body);
    const result = await setRolePermissions(id, permissionIds);
    return successResponse(res, 200, "Role permissions updated", result);
  } catch (err) {
    next(err);
  }
}
