import api from "./axios";

/**
 * Product reviews & ratings.
 *   - public: approved reviews + rating summary for a product
 *   - retailer: eligibility + submit (session cookie carries identity)
 *   - admin: moderation queue
 */
export const reviewsApi = {
  // Public — approved reviews for a product slug/SKU. { summary, data, ... }
  list: (slug, params) =>
    api.get(`/public/reviews/${slug}`, { params }).then((r) => r.data.data),

  // Retailer — can I review this product? { eligible, reason, myReview }
  eligibility: (slug) =>
    api
      .get(`/retailer/reviews/eligibility/${slug}`, { skipAuthRedirect: true })
      .then((r) => r.data.data),

  // Retailer — submit a review. body: { productId, rating, title?, comment }
  create: (body) => api.post("/retailer/reviews", body).then((r) => r.data.data),

  // Retailer — my own reviews.
  mine: (params) => api.get("/retailer/reviews/mine", { params }).then((r) => r.data.data),
};

export const adminReviewsApi = {
  // params: { page, limit, status, productId, q }
  list: (params) => api.get("/admin/reviews", { params }).then((r) => r.data.data),

  // body: { status: 'APPROVED'|'REJECTED', rejectionReason? }
  moderate: (id, body) => api.patch(`/admin/reviews/${id}`, body).then((r) => r.data.data),

  remove: (id) => api.delete(`/admin/reviews/${id}`).then((r) => r.data.data),
};
