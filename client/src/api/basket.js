import api from "./axios";

const base = "/retailer/basket";

export const basketApi = {
  get: () => api.get(base).then((r) => r.data.data),

  addItem: (payload) =>
    api.post(`${base}/items`, payload).then((r) => r.data.data),

  updateItem: (id, payload) =>
    api.patch(`${base}/items/${id}`, payload).then((r) => r.data.data),

  removeItem: (id) =>
    api.delete(`${base}/items/${id}`).then((r) => r.data.data),

  clear: () => api.delete(base).then((r) => r.data.data),
};
