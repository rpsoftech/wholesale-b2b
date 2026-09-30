# Kuyer Sah B2B — Module Build Plan

> B2B jewelry catalogue & enquiry platform. Retailers browse catalogue, curate
> baskets, raise enquiries. Admin approves retailers, manages catalogue (ERP
> synced), responds to enquiries, shares quotations. **No online checkout.**

---

## Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js + Express 5 |
| DB | PostgreSQL + Prisma 7 (with `@prisma/adapter-pg`) |
| Auth | Session-based (pg session store) + OTP |
| Caching | Redis |
| File upload | Multer + S3/CloudFront |
| Email | Nodemailer |
| SMS/OTP | Twilio |
| Realtime | Socket.IO |

## Folder Convention (module-first, flat, camelCase)

```
server/
  modules/
    <moduleName>/
      <moduleName>Route.js
      <moduleName>Controller.js
      <moduleName>Service.js
      <moduleName>Validator.js
  middleware/        ← shared, infra
  utils/             ← shared helpers
  config/            ← prisma, redis, cors, session
  prisma/            ← schema + migrations
```

Example — adminAuth module:
```
modules/adminAuth/
  adminAuthRoute.js
  adminAuthController.js
  adminAuthService.js
  adminAuthValidator.js
```

Every module exposes a router from `<moduleName>/<moduleName>Route.js`. Master router
[server/modules/index.js](server/modules/index.js) mounts each under `/api/v1/<path>`.

**No sub-folders inside a module.** Files are flat with module-prefix names.

---

## Build Order

Modules build in dependency order. Each is its own deliverable — do not start
the next until the previous is functional + tested.

1. **retailerAuth** — foundation; nothing else works without retailer login
2. **adminAuth** — needed to approve retailers + manage everything
3. **permission** — RBAC for admin staff
4. **masters** — filter dropdown sources (catalogue depends on these)
5. **catalogue** — products + variants + images + search
6. **enquiryBasket** — basket CRUD (needs catalogue + retailerAuth)
7. **enquiry** — raise/list/status (needs basket)
8. **quotation** — admin pricing artifact (needs enquiry)
9. **sync** — ERP integration (can be moved earlier if ERP feed is available)
10. **notification** — bell + socket (cross-cutting, last)

---

## Cross-cutting decisions (lock these once before building)

- **Validation library** — TBD (Zod recommended)
- **Response envelope** — `{ success: bool, data?: any, error?: { code, message } }`
- **Pagination** — keyset (cursor) for large lists, offset for small
- **Error format** — uniform via [server/utils/responseHandler.js](server/utils/responseHandler.js) + [server/middleware/errorHandler.js](server/middleware/errorHandler.js)
- **Logger** — TBD (Pino recommended)
- **API versioning** — `/api/v1/...`
- **Auth pattern** — session cookie (`connect-pg-simple`), middleware reads `req.session.user`

---

## Module 1 — retailerAuth

**Purpose:** retailer signup, email/phone verify, login (password + OTP), password reset.

**DB models:** [Retailer](server/prisma/schema.prisma#L26), [Session](server/prisma/schema.prisma#L130).

**Endpoints:**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/retailer/signup` | — | Register; uploads verificationDocs; status = PENDING |
| POST | `/api/v1/auth/retailer/verify-email` | — | Confirm email token |
| POST | `/api/v1/auth/retailer/login` | — | Email/phone + password |
| POST | `/api/v1/auth/retailer/login-otp/send` | — | Trigger phone OTP |
| POST | `/api/v1/auth/retailer/login-otp/verify` | — | Verify OTP, create session |
| POST | `/api/v1/auth/retailer/forgot-password` | — | Send reset link |
| POST | `/api/v1/auth/retailer/reset-password` | — | Apply new password |
| POST | `/api/v1/auth/retailer/logout` | retailer | Destroy session |
| GET | `/api/v1/auth/retailer/me` | retailer | Current profile |
| PATCH | `/api/v1/auth/retailer/me` | retailer | Update profile fields |

**Critical rules:**
- Block login if `status !== 'APPROVED'`.
- Lock OTP after 5 failed attempts within 15 min (`otpAttempts`, `otpLastAttempt`).
- Hash password with bcrypt (already in deps).

**Deliverables:** working signup → admin sees PENDING → after approval, retailer can log in.

---

## Module 2 — adminAuth

**Purpose:** admin login, retailer approval/rejection workflow.

**DB models:** [Admin](server/prisma/schema.prisma#L69), [Retailer](server/prisma/schema.prisma#L26).

**Endpoints:**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/admin/login` | — | Email + password (+ optional OTP) |
| POST | `/api/v1/auth/admin/logout` | admin | Destroy session |
| POST | `/api/v1/auth/admin/forgot-password` | — | Reset flow |
| POST | `/api/v1/auth/admin/reset-password` | — | Apply new password |
| GET | `/api/v1/auth/admin/me` | admin | Current admin + role + permissions |
| GET | `/api/v1/admin/retailers` | admin | Paginated list, filter by status/createdAt |
| GET | `/api/v1/admin/retailers/:id` | admin | Detail incl. verificationDocs |
| PATCH | `/api/v1/admin/retailers/:id/approve` | admin (perm: RETAILER_APPROVE) | Set APPROVED + approvedBy + emit notification |
| PATCH | `/api/v1/admin/retailers/:id/reject` | admin | Set REJECTED + reason |
| PATCH | `/api/v1/admin/retailers/:id/suspend` | admin | Set SUSPENDED |

**Deliverables:** admin can see pending queue, approve/reject/suspend retailers.

---

## Module 3 — permission (RBAC)

**Purpose:** roles + permissions for admin staff; create new admins.

**DB models:** [Role](server/prisma/schema.prisma#L99), [Permission](server/prisma/schema.prisma#L109), [RolePermission](server/prisma/schema.prisma#L120), [Admin.extraPermissions](server/prisma/schema.prisma#L78).

**Endpoints:**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/admin/permissions` | Seeded list, grouped by module |
| POST | `/api/v1/admin/permissions/seed` | One-time bootstrap (idempotent) |
| GET | `/api/v1/admin/roles` | List roles + their perms |
| POST | `/api/v1/admin/roles` | Create role |
| PATCH | `/api/v1/admin/roles/:id` | Rename / change perms |
| DELETE | `/api/v1/admin/roles/:id` | Delete (refuse if assigned to admins) |
| POST | `/api/v1/admin/admins` | Create staff admin (assign role) |
| GET | `/api/v1/admin/admins` | List staff |
| PATCH | `/api/v1/admin/admins/:id` | Update name/email/role/extraPerms |
| PATCH | `/api/v1/admin/admins/:id/toggle-active` | Activate/deactivate |

**Build step:** seed canonical permissions first (RETAILER_*, ENQUIRY_*, QUOTATION_*, CATALOGUE_*, SYNC_*, NOTIFICATION_*).

---

## Module 4 — masters

**Purpose:** filter dropdown sources. All admin-managed, public-read.

**DB models:** [Category](server/prisma/schema.prisma#L152) (hierarchical), [Collection](server/prisma/schema.prisma#L173), [MetalColor](server/prisma/schema.prisma#L203), [Purity](server/prisma/schema.prisma#L215), [StoneType](server/prisma/schema.prisma#L227), [Occasion](server/prisma/schema.prisma#L192).

**Endpoints (one set per master, follow same pattern):**

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/categories` | public | Tree with parent/children, only `isActive` |
| GET | `/api/v1/categories/:slug` | public | Detail + immediate children |
| POST | `/api/v1/admin/categories` | admin | Create (with parentId) |
| PATCH | `/api/v1/admin/categories/:id` | admin | Update name/sortOrder/isActive/parent |
| DELETE | `/api/v1/admin/categories/:id` | admin | Soft via isActive (refuse if has products) |

Same CRUD for: `/api/v1/collections`, `/api/v1/metal-colors`, `/api/v1/purities`, `/api/v1/stone-types`, `/api/v1/occasions`.

**Why masters first:** every catalogue create/filter call needs these IDs.

---

## Module 5 — catalogue

**Purpose:** Product master + variants + images + search/filter.

**DB models:** [Product](server/prisma/schema.prisma#L243), [ProductVariant](server/prisma/schema.prisma#L300), [ProductImage](server/prisma/schema.prisma#L286), [ProductVariantImage](server/prisma/schema.prisma#L347).

**Read endpoints (retailer-facing):**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/products` | List w/ pagination, simple filter |
| GET | `/api/v1/products/:slug` | Detail incl. variants + images |
| GET | `/api/v1/products/:id/variants` | All variants of a product |
| POST | `/api/v1/products/search` | Full-text + filter (spec section 18) |

**Search payload (per spec section 18):**
```json
{
  "page": 1, "limit": 20,
  "search": "bridal ring",
  "categoryIds": [], "collectionIds": [], "occasionIds": [],
  "productTypes": [], "genders": [],
  "metalColorIds": [], "purityIds": [], "stoneTypeIds": [],
  "weightMin": 5, "weightMax": 20,
  "isFeatured": null, "isNewArrival": null, "isBestSeller": null,
  "tags": [],
  "sortBy": "latest" // latest | popular
}
```
Backend uses the GIN/trigram/full-text indexes already in DB.

**Admin write endpoints:**

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/admin/products` | Create product (admin-created or seed) |
| PATCH | `/api/v1/admin/products/:id` | Update fields, tags, relations |
| DELETE | `/api/v1/admin/products/:id` | Soft via isActive |
| POST | `/api/v1/admin/products/:id/variants` | Add variant |
| PATCH | `/api/v1/admin/variants/:id` | Update variant fields |
| DELETE | `/api/v1/admin/variants/:id` | Soft via isActive |
| POST | `/api/v1/admin/products/:id/images` | Upload product image(s) |
| POST | `/api/v1/admin/variants/:id/images` | Upload variant image(s) |
| PATCH | `/api/v1/admin/images/:id/reorder` | Change displayOrder |

**Deliverables:** complete browsing experience — product list, detail, search, filter — backed by indexes already in DB.

---

## Module 6 — enquiryBasket

**Purpose:** Retailer maintains multiple named baskets (one or many active at a time).

**DB models:** [EnquiryBasket](server/prisma/schema.prisma#L371), [EnquiryBasketItem](server/prisma/schema.prisma#L393).

**Endpoints (all require retailer auth):**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/baskets` | All retailer baskets (filter by status) |
| GET | `/api/v1/baskets/:id` | Detail with items + variant info |
| POST | `/api/v1/baskets` | Create new basket (name required) |
| PATCH | `/api/v1/baskets/:id` | Update name/description |
| PATCH | `/api/v1/baskets/:id/set-default` | Make this the default |
| DELETE | `/api/v1/baskets/:id` | Soft (status = ARCHIVED) |
| POST | `/api/v1/baskets/:id/items` | Add variantId + qty + remark |
| PATCH | `/api/v1/baskets/:id/items/:itemId` | Update qty/remark |
| DELETE | `/api/v1/baskets/:id/items/:itemId` | Remove item |

**Rules:**
- Cannot modify a basket once `status = SUBMITTED`.
- `(basketId, variantId)` unique — adding same variant twice → increment quantity.

---

## Module 7 — enquiry

**Purpose:** Convert a basket into an enquiry; admin manages state.

**DB models:** [Enquiry](server/prisma/schema.prisma#L420), [EnquiryItem](server/prisma/schema.prisma#L455), [EnquiryStatusHistory](server/prisma/schema.prisma#L485).

**Retailer endpoints:**

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/enquiries` | Raise from basketId; snapshots items; sets basket to SUBMITTED |
| GET | `/api/v1/enquiries` | Retailer's enquiries (filter by status) |
| GET | `/api/v1/enquiries/:id` | Detail incl. items + history + quotations |
| POST | `/api/v1/enquiries/:id/cancel` | Only if status in PENDING/IN_REVIEW |

**Admin endpoints:**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/admin/enquiries` | Paginated, filter status/retailer/assignedTo |
| GET | `/api/v1/admin/enquiries/:id` | Full detail + retailer profile |
| PATCH | `/api/v1/admin/enquiries/:id/assign` | Assign to admin staff |
| PATCH | `/api/v1/admin/enquiries/:id/status` | Move state forward; writes EnquiryStatusHistory |
| PATCH | `/api/v1/admin/enquiries/:id/internal-note` | Update internal note |

**Snapshot rule:** EnquiryItem stores `productName`, `productSku`, `imageUrl`, weights, etc. so enquiry history survives variant deletion/changes.

**Status flow:** `PENDING → IN_REVIEW → CONTACTED → QUOTED → NEGOTIATING → CONFIRMED → CLOSED` (or `CANCELLED`/`REJECTED` at any point).

---

## Module 8 — quotation

**Purpose:** Admin's pricing artifact for an enquiry. Versioned (revisions allowed). PDF download.

**DB models:** [Quotation](server/prisma/schema.prisma#L511), [QuotationItem](server/prisma/schema.prisma#L540).

**Admin endpoints:**

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/admin/enquiries/:enquiryId/quotations` | Create DRAFT |
| GET | `/api/v1/admin/quotations` | List with filters |
| GET | `/api/v1/admin/quotations/:id` | Detail with items |
| PATCH | `/api/v1/admin/quotations/:id` | Update items / amounts / notes (DRAFT only) |
| POST | `/api/v1/admin/quotations/:id/send` | DRAFT → SENT; sets sentAt; notification to retailer |
| POST | `/api/v1/admin/quotations/:id/revise` | Creates v(n+1), marks old as REVISED |
| GET | `/api/v1/admin/quotations/:id/pdf` | Generate (cache pdfUrl) |
| POST | `/api/v1/admin/quotations/:id/expire` | Mark EXPIRED |

**Retailer endpoints:**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/enquiries/:id/quotations` | All quotations on this enquiry |
| GET | `/api/v1/quotations/:id` | Detail (only own) |
| POST | `/api/v1/quotations/:id/accept` | SENT → ACCEPTED; sets respondedAt |
| POST | `/api/v1/quotations/:id/reject` | SENT → REJECTED |

**Decimal money everywhere** — Decimal(14,2). Recompute lineTotal from `unitPrice * quantity - discountAmount + taxAmount` server-side.

---

## Module 9 — sync (ERP integration)

**Purpose:** Pull product/variant/category/master data from ERP on schedule + manual trigger. Track everything in SyncLog.

**DB models:** [SyncLog](server/prisma/schema.prisma#L592) + writes to Product, ProductVariant, Category, Collection, masters.

**Endpoints (all admin):**

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/admin/sync/products` | Manual trigger; creates SyncLog; upsert by `erpId` |
| POST | `/api/v1/admin/sync/variants` | Manual variant sync |
| POST | `/api/v1/admin/sync/categories` | Manual category sync |
| POST | `/api/v1/admin/sync/masters` | Manual master data sync |
| POST | `/api/v1/admin/sync/images` | Manual image refresh |
| GET | `/api/v1/admin/sync/logs` | Paginated history |
| GET | `/api/v1/admin/sync/logs/:id` | Detail incl. errorDetails JSON |
| POST | `/api/v1/admin/sync/webhook/:secret` | (optional) ERP push webhook |

**Cron schedule (per spec):**
- Products + variants: every 30 min
- Images: daily
- Categories + masters: daily

**Sync engine rules:**
- Use `prisma.product.upsert({ where: { erpId } })` — race-safe.
- Batch in transactions of ~500 rows.
- Always create `SyncLog` row first with status RUNNING; update at end.
- On failure: status FAILED, save errorMessage + errorDetails, alert admins via Notification.

### As built (2026-09-30)

- **ERP:** `ERP_BASE_URL` (default `https://jwelly.rpgold.in/v1`, no auth). Endpoints used: `/api/products/all?limit&offset`
  (page until a short page — the response `total` is only the page size), `/api/categories`, `/api/purities`,
  `/api/stone-types`, `/api/metal-colors`, `/api/occasions`.
- **Endpoints:** `GET /admin/sync/status`, `POST /admin/sync/run {scope: all|products|masters}` (202, runs in background,
  409 if a run is RUNNING in any process), `GET /admin/sync/logs`, `GET /admin/sync/logs/:id`.
- **Schedule:** products every 30 min, masters daily 02:30 IST. Env: `ERP_SYNC_ENABLED=false` to switch off,
  `ERP_SYNC_PRODUCTS_CRON`, `ERP_SYNC_MASTERS_CRON`.
- **Mapping:** ERP category → `Collection` (by `erpId`); storefront `Category` derived from the ERP item name
  (`erpCategoryMap.js`: VITTY→rings, BUTTY/LATKAN/KANSER→earrings, PENDAL→pendants, LUCKY→bracelets…) only on create —
  admin re-files are never overwritten. Purity from variant `vSellTunch` → `"<tunch>M"` (e.g. 92 → 92M).
  Variant stores `tunch` / `wastage` (shown only to KYC-approved retailers).
- **Ownership:** ERP owns name, sku, productType, weights, purity, tunch, wastage, `erpActive`. Admin owns images,
  description, category, flags, visibility, `isActive`. Storefront shows a product only when `isActive` and
  `erpActive !== false`. Products dropped by the ERP get `erpActive=false` — never deleted.
- **Diff-based:** unchanged rows are skipped (~5 s for 1,002 products); first import ~60 s.

---

## Module 10 — notification

**Purpose:** Bell/inbox for admin + retailer. Optionally socket-push.

**DB model:** [Notification](server/prisma/schema.prisma#L643).

**Endpoints (audience-aware, server decides ADMIN vs RETAILER from session):**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/notifications` | Paginated, filter status |
| GET | `/api/v1/notifications/unread-count` | Badge count |
| PATCH | `/api/v1/notifications/:id/read` | Mark single read |
| POST | `/api/v1/notifications/mark-all-read` | Bulk |
| DELETE | `/api/v1/notifications/:id` | Soft delete |

**Emission points (from other modules, not separate endpoints):**
- Retailer signs up → notify admins (`RETAILER_SIGNUP`)
- Admin approves retailer → notify retailer (`RETAILER_APPROVED`)
- Retailer raises enquiry → notify admins (`ENQUIRY_RAISED`)
- Admin moves enquiry status → notify retailer (`ENQUIRY_STATUS_CHANGED`)
- Admin sends quotation → notify retailer (`QUOTATION_SHARED`)
- Retailer accepts quotation → notify admins (`QUOTATION_ACCEPTED`)
- Sync fails → notify admins (`SYNC_FAILED`)

**Realtime:** emit via Socket.IO once persisted (already set up in [server/index.js](server/index.js)).

---

## Definition of Done (per module)

A module is "done" when:

1. All endpoints respond with the agreed envelope.
2. Auth middleware applied where required.
3. Validation rejects malformed input with 400.
4. Error paths return appropriate status (401/403/404/409/500).
5. Manually testable via curl or Postman against a seeded DB.
6. Notifications emitted at the right hook points.
7. No `console.log` in production paths (use logger).
8. No `npm run dev` regression — server still starts.

---

## What's intentionally NOT in this plan (out of scope)

- Payments / checkout / gateway integration
- Customer reviews / ratings / wishlists
- Gift cards / coupons / discounts
- Blog / CMS pages
- Multi-currency / FX
- Frontend implementation (separate work plan)

---

## Progress tracker

| # | Module | Status | Done date |
|---|---|---|---|
| 0 | Schema + migrations + perf indexes | ✅ Done | 2026-05-12 |
| 0 | Old code wipe + modules/ scaffold | ✅ Done | 2026-05-12 |
| 0 | API standards locked | ✅ Done | 2026-05-12 |
| 1 | adminAuth | ✅ Done | 2026-05-12 |
| 2 | permission (RBAC) | ✅ Done | 2026-05-12 |
| 3 | adminManagement (staff CRUD) | 🔲 Pending | |
| 4 | adminProfile (self mgmt) | 🔲 Pending | |
| 5 | masters CRUD | 🔲 Pending | |
| 6 | catalogue admin CRUD | 🔲 Pending | |
| 7 | sync (ERP triggers + logs) | ✅ Done (2026-09-30) | `server/modules/erpSync` — ERP `jwelly.rpgold.in/v1`, cron 30 min |
| 8 | retailerManagement (admin approval) | 🔲 Pending | |
| 9 | enquiry admin side | 🔲 Pending | |
| 10 | quotation admin side | 🔲 Pending | |
| 11 | notification admin side | 🔲 Pending | |
| — | retailerAuth + retailer-facing modules | 🔲 After admin done | |
