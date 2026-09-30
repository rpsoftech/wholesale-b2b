// The RP Gold CDN (cdn.rpgold.in, via POST /admin/media/upload) accepts JPG and
// PNG only — it stores webp but never serves it back.
export const IMAGE_ACCEPT = "image/jpeg,image/png";
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** Returns an error message, or "" when the file can go to the CDN. */
export function checkImageFile(file) {
  if (!file) return "No file selected";
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Use a JPG or PNG image";
  if (file.size > IMAGE_MAX_BYTES) return "Image must be 10 MB or smaller";
  return "";
}
