/**
 * Canonical permission catalogue.
 * Seeded into the DB by `seedPermissions()` (idempotent — safe to re-run).
 *
 * Naming: <MODULE>_<ACTION>. Modules are coarse-grained.
 *
 * The ADMIN role bypasses all checks (see middleware/requireAdmin.js).
 * Every other role (e.g. STAFF) is permission-gated.
 * For everyone else, the requirePermission(name) middleware enforces these.
 */

export const PERMISSIONS = [
  // Retailer management (admin-side)
  { name: "RETAILER_VIEW", label: "View retailers", module: "Retailer" },
  { name: "RETAILER_CREATE", label: "Register retailer", module: "Retailer" },
  { name: "RETAILER_APPROVE", label: "Approve retailer", module: "Retailer" },
  { name: "RETAILER_REJECT", label: "Reject retailer", module: "Retailer" },
  { name: "RETAILER_SUSPEND", label: "Suspend retailer", module: "Retailer" },

  // Enquiry management
  { name: "ENQUIRY_VIEW", label: "View enquiries", module: "Enquiry" },
  { name: "ENQUIRY_ASSIGN", label: "Assign enquiry", module: "Enquiry" },
  { name: "ENQUIRY_STATUS_UPDATE", label: "Update enquiry status", module: "Enquiry" },
  { name: "ENQUIRY_NOTE", label: "Add internal note", module: "Enquiry" },
  { name: "ENQUIRY_CONTACT", label: "Contact retailer on WhatsApp", module: "Enquiry" },

  // Quotation
  { name: "QUOTATION_VIEW", label: "View quotations", module: "Quotation" },
  { name: "QUOTATION_CREATE", label: "Create quotation", module: "Quotation" },
  { name: "QUOTATION_UPDATE", label: "Update quotation", module: "Quotation" },
  { name: "QUOTATION_SEND", label: "Send quotation to retailer", module: "Quotation" },
  { name: "QUOTATION_REVISE", label: "Create quotation revision", module: "Quotation" },
  { name: "QUOTATION_EXPIRE", label: "Mark quotation expired", module: "Quotation" },

  // Catalogue (Product + Variant + Image)
  { name: "CATALOGUE_VIEW", label: "View catalogue (admin)", module: "Catalogue" },
  { name: "CATALOGUE_CREATE", label: "Create product/variant", module: "Catalogue" },
  { name: "CATALOGUE_UPDATE", label: "Update product/variant", module: "Catalogue" },
  { name: "CATALOGUE_DELETE", label: "Delete product/variant", module: "Catalogue" },

  // Master data (categories, collections, metal colors, purities, stone types, occasions)
  { name: "MASTER_VIEW", label: "View master data", module: "Masters" },
  { name: "MASTER_CREATE", label: "Create master entry", module: "Masters" },
  { name: "MASTER_UPDATE", label: "Update master entry", module: "Masters" },
  { name: "MASTER_DELETE", label: "Delete master entry", module: "Masters" },

  // ERP Sync
  { name: "SYNC_TRIGGER", label: "Trigger ERP sync", module: "Sync" },
  { name: "SYNC_VIEW_LOGS", label: "View sync logs", module: "Sync" },

  // Admin staff management
  { name: "ADMIN_VIEW", label: "View admin staff", module: "Admin" },
  { name: "ADMIN_CREATE", label: "Create admin staff", module: "Admin" },
  { name: "ADMIN_UPDATE", label: "Update admin staff", module: "Admin" },
  { name: "ADMIN_DELETE", label: "Delete admin staff", module: "Admin" },

  // Role + permission management
  { name: "ROLE_VIEW", label: "View roles", module: "Role" },
  { name: "ROLE_CREATE", label: "Create role", module: "Role" },
  { name: "ROLE_UPDATE", label: "Update role", module: "Role" },
  { name: "ROLE_DELETE", label: "Delete role", module: "Role" },
  { name: "PERMISSION_VIEW", label: "View permissions", module: "Role" },

  // Product reviews & ratings (moderation)
  { name: "REVIEW_VIEW", label: "View product reviews", module: "Review" },
  { name: "REVIEW_MODERATE", label: "Approve / reject / delete reviews", module: "Review" },

  // Notification (admin-side)
  { name: "NOTIFICATION_VIEW", label: "View notifications", module: "Notification" },
  { name: "NOTIFICATION_SEND_CUSTOM", label: "Send custom notification", module: "Notification" },

  // Site settings (WhatsApp number, branding, etc.)
  { name: "SETTINGS_VIEW", label: "View site settings", module: "Settings" },
  { name: "SETTINGS_UPDATE", label: "Update site settings", module: "Settings" },

  // Storefront CMS (home page content — draft & publish)
  { name: "CONTENT_VIEW", label: "View page content", module: "Content" },
  { name: "CONTENT_UPDATE", label: "Edit & publish page content", module: "Content" },
];

// The full-access role — bypasses every permission check.
export const ADMIN_ROLE = "ADMIN";
