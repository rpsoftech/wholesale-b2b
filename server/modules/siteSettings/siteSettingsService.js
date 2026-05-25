import prisma from "../../config/prismaClient.js";

// Fixed singleton id — only one SiteSetting row ever exists.
const SETTINGS_ID = "default";

const PUBLIC_FIELDS = {
  whatsappAdminNumber: true,
  businessName: true,
  supportEmail: true,
  supportPhone: true,
};

const ADMIN_FIELDS = {
  ...PUBLIC_FIELDS,
  adminBaseUrl: true,
  createdAt: true,
  updatedAt: true,
};

/**
 * Load (and lazily create) the singleton row.
 * Internal — used by other services that need the settings object.
 */
export async function getSettingsRaw() {
  let row = await prisma.siteSetting.findUnique({ where: { id: SETTINGS_ID } });
  if (!row) {
    row = await prisma.siteSetting.create({ data: { id: SETTINGS_ID } });
  }
  return row;
}

/** Public-facing settings — safe for unauthenticated callers (storefront, etc.) */
export async function getPublicSettings() {
  const row = await getSettingsRaw();
  return {
    whatsappAdminNumber: row.whatsappAdminNumber,
    businessName: row.businessName,
    supportEmail: row.supportEmail,
    supportPhone: row.supportPhone,
  };
}

/** Full admin view + the singleton id. */
export async function getAdminSettings() {
  const row = await getSettingsRaw();
  return {
    id: row.id,
    whatsappAdminNumber: row.whatsappAdminNumber,
    businessName: row.businessName,
    supportEmail: row.supportEmail,
    supportPhone: row.supportPhone,
    adminBaseUrl: row.adminBaseUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function updateSettings(patch) {
  // Drop undefined keys so we never overwrite untouched fields with null.
  const data = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined)
  );
  const row = await prisma.siteSetting.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, ...data },
    update: data,
    select: ADMIN_FIELDS,
  });
  return { id: SETTINGS_ID, ...row };
}
