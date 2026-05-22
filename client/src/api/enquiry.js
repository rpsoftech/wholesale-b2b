import api from "./axios";

const base = "/retailer/enquiries";

export const enquiryApi = {
  // params: { page, limit, status }
  list: (params) => api.get(base, { params }).then((r) => r.data.data),

  detail: (id) => api.get(`${base}/${id}`).then((r) => r.data.data),
};
