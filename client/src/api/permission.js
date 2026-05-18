import api from "./axios";

export const permissionApi = {
  listPermissions: () => api.get("/admin/permissions").then((r) => r.data),

  listRoles: (params = {}) =>
    api.get("/admin/roles", { params }).then((r) => r.data),

  getRole: (id) => api.get(`/admin/roles/${id}`).then((r) => r.data),

  createRole: (payload) =>
    api.post("/admin/roles", payload).then((r) => r.data),

  updateRole: (id, payload) =>
    api.patch(`/admin/roles/${id}`, payload).then((r) => r.data),

  deleteRole: (id) => api.delete(`/admin/roles/${id}`).then((r) => r.data),

  setRolePermissions: (id, permissionIds) =>
    api
      .put(`/admin/roles/${id}/permissions`, { permissionIds })
      .then((r) => r.data),
};
