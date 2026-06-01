import api from "../api/axios.js";

/**
 * Upload many images in a SINGLE request through our backend, which forwards
 * each one to the CDN file server. Routing through the API keeps it
 * same-origin (no CORS) and keeps the CDN token server-side.
 *
 * @param {Array<{ file: File, filename?: string }>} entries
 * @param {object} [opts]
 * @param {string} [opts.sku]         SKU sent alongside (server filename fallback)
 * @param {string} [opts.socketId]    socket id for live per-file progress events
 * @param {(pct:number)=>void} [opts.onProgress]  0–100 network-send progress
 * @returns {Promise<{ results: Array<{ filename: string, url?: string, ok: boolean, error?: string }>, uploaded: number, failed: number, saved: { linkedTo: string|null, count: number } }>}
 */
export async function uploadBatchToCdn(entries, { sku, socketId, onProgress } = {}) {
  const form = new FormData();
  for (const { file, filename } of entries) {
    form.append("files", file, filename || file.name);
  }
  if (sku) form.append("sku", sku);
  if (socketId) form.append("socketId", socketId);

  const res = await api.post("/admin/media/upload", form, {
    // Clear the JSON default so the browser sets multipart/form-data WITH its
    // boundary — otherwise the server can't parse the body.
    headers: { "Content-Type": undefined },
    // Stay on the page if this 401s — show an inline error instead of bouncing
    // the user to the login screen mid-upload.
    skipAuthRedirect: true,
    timeout: 300000,
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    },
  });

  return res.data?.data || res.data || { results: [] };
}
