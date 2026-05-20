import api from "./axios";

const base = "/retailer/kyc";

export const retailerKycApi = {
  // Current KYC status + document slots (signed view URLs)
  status: () => api.get(base).then((r) => r.data),

  /**
   * Upload one or more KYC documents.
   * @param {Object} filesByType - { GST_CERTIFICATE: File, PAN_CARD: File, ... }
   * @param {Function} onProgress - optional (0-100) progress callback
   */
  upload: (filesByType, onProgress) => {
    const fd = new FormData();
    for (const [type, file] of Object.entries(filesByType)) {
      if (file) fd.append(type, file);
    }
    return api
      .post(`${base}/upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        },
      })
      .then((r) => r.data);
  },

  submit: () => api.post(`${base}/submit`).then((r) => r.data),
};
