# API Standards — Kuyer Sah B2B

> Every endpoint in this project MUST follow these rules. They are the
> "optimized API" baseline. Treat this as a checklist — don't ship a module
> with any of these missed.

---

## 1. Folder & file convention

Every module under `server/modules/<moduleName>/` is **flat — no sub-folders**. Files are named with the module prefix:

```
<moduleName>/
  <moduleName>Route.js        ← Express router export
  <moduleName>Controller.js   ← HTTP layer only (parse, call service, respond)
  <moduleName>Service.js      ← business logic (the only place that talks to Prisma)
  <moduleName>Validator.js    ← Zod schemas for inputs
```

Example — adminAuth module:
```
modules/adminAuth/
  adminAuthRoute.js
  adminAuthController.js
  adminAuthService.js
  adminAuthValidator.js
```

Rules:
- `camelCase` for folder + file names.
- File names use the module prefix + role suffix (no dots: `adminAuthService.js`, not `adminAuth.service.js`).
- NO `routes/`, `controller/`, `services/` sub-folders inside a module.
- Controllers never touch Prisma directly — always through services.
- One file per concern; no 800-line controllers. If a module grows large, split into multiple modules.

## 2. Request validation (Zod, always)

- Every body / query / params payload validated via Zod in `validators.js`.
- Controllers call `schema.parse(req.body)` → ZodError auto-caught by [middleware/errorHandler.js](middleware/errorHandler.js).
- Use `.strict()` on object schemas if you want to reject unknown fields.
- Reuse schemas via `.pick()` / `.omit()` instead of redefining.

```js
import { z } from "zod";
export const createX = z.object({ ... });
export const updateX = createX.partial();
```

## 3. Response envelope (uniform)

Success:
```json
{ "success": true, "message": "<short message>", "data": { ... } }
```
Error (from errorHandler):
```json
{ "success": false, "message": "...", "errors"?: [...], "code"?: "..." }
```
Use `successResponse(res, status, message, data)` from [utils/responseHandler.js](utils/responseHandler.js). Never write raw `res.json(...)` in controllers.

## 4. Error handling

- Controllers wrap in `try/catch` and `next(err)`. NEVER `res.status(500).send(...)` directly.
- Throw `new AppError(message, statusCode)` from services. Let errorHandler do the response.
- Don't leak stack/internals in production (already handled).
- `handlePrismaError` already maps P2002 → 409, etc. Reuse it.

## 5. Authentication & authorization

- Routes that need login: `requireAdmin` or `requireRetailer` middleware (next module).
- Permission gating: `requirePermission('NAME')` after `requireAdmin`.
- Session payload: `req.session.user = { id, adminId | retailerId, role, email }`.
- Never read `req.body.userId` — always trust the session.

## 6. Pagination (mandatory for any list endpoint)

- Default page size: 20. Max: 100.
- Two flavors:
  - **Offset** for small lists / admin pages: `page`, `limit`.
  - **Keyset (cursor)** for large/catalogue lists: `cursor`, `limit`. Use the indexed `createdAt DESC, id DESC` pattern.
- Return shape:
  ```json
  { "data": [...], "page": 1, "limit": 20, "total": 120, "nextCursor"?: "..." }
  ```
- NEVER `findMany()` without limit. NEVER use `skip` for large offsets.

## 7. Field selection (no `SELECT *`)

- Always use Prisma `select` or `include` with intent. Don't return password, tokens, OTP hashes, internal notes.
- Define a `shape<Entity>(row)` helper per service that strips sensitive fields.
- For lists: select only listing-relevant columns.
- For details: include only the relations you need.

## 8. Query patterns (DB-side optimization)

- **Use the indexes already in DB.** Filter by indexed columns first.
- **Avoid N+1.** Use `include` / `select` with relations, or batch via `findMany({ where: { id: { in: [...] } } })`.
- **Bulk writes:** `createMany`, `updateMany`. For sync: `upsert` by `erpId`.
- **Transactions:** use `prisma.$transaction([...])` when 2+ writes must succeed together.
- **Full-text product search:** use the `idx_product_search_fulltext` expression index via `prisma.$queryRaw` with `to_tsvector(...) @@ plainto_tsquery(...)`.
- **Trigram fuzzy SKU/name:** `ILIKE '%term%'` hits `gin_trgm_ops` indexes.
- **Weight range, status, isActive filters:** already indexed — use them.

## 9. Caching (Redis where it helps)

Cache reads that:
- Are read-heavy and rarely change (master lists: categories, collections, metal-colors, etc.).
- Have a stable key (slug, id).

Pattern (use [utils/redisService.js](utils/redisService.js)):
```js
const cached = await RedisService.get(key);
if (cached) return cached;
const fresh = await prisma....;
await RedisService.set(key, fresh, ttlSeconds);
return fresh;
```

Invalidate on writes:
- After admin creates/updates/deletes any master row → `RedisService.del('masters:categories:*')` etc.
- After ERP sync run → invalidate the entity's cache keys.

Don't cache: per-user data (basket, enquiries), anything containing PII, anything frequently mutating.

## 10. Logging

- HTTP: morgan already attached.
- App-level: use `console.log` only in dev. In services, throw errors with context — let errorHandler log them.
- NEVER log passwords, OTPs, tokens, full session contents, request bodies of auth endpoints.

## 11. Rate limiting

For sensitive endpoints (login, OTP send, forgot password):
- Per-IP limit: 10 req / 15 min.
- Per-account limit: 5 failures / 15 min lockout (already in schema via `otpAttempts` / `otpLastAttempt`).
- Apply at route level: `router.post('/login', loginRateLimit, ctrl)`.
- TBD: pick a library (express-rate-limit or custom Redis-backed).

## 12. Input sanitization & security

- Validation via Zod handles type / shape.
- For free-text fields stored in DB and rendered in admin UI (notes, descriptions): sanitize on render, not on store. Don't strip user content.
- File uploads via Multer: enforce mime type + size limit at multer config.
- Never interpolate user input into raw SQL. Use Prisma's `$queryRaw\`...\`` (tagged template, auto-escaped), never `$queryRawUnsafe`.

## 13. Response time targets

| Operation | Target p95 |
|---|---|
| Master list (cached) | < 30 ms |
| Master list (uncached) | < 80 ms |
| Product list / search | < 250 ms |
| Product detail | < 100 ms |
| Basket / enquiry ops | < 150 ms |
| Login flows | < 500 ms (acceptable since infrequent) |

If you exceed, check: indexes used? select narrow? include depth? cache miss reasons?

## 14. Notifications hookpoints

When a write changes state that someone should know about, emit a Notification in the same transaction (or right after). See module 10 notification spec.

## 15. Audit log

For state-changing admin actions (retailer approve/reject/suspend, quotation send, sync trigger), the action's "who did it" is captured via the FK (`approvedById`, `createdById`, `triggeredById`). Use these fields — don't make a separate audit log table.

## 16. Sync engine specifics (module 9)

- Every sync writes a `SyncLog` row first (`status: RUNNING`), updates on completion.
- Use `upsert` by stable `erpId` — never insert blindly.
- Batch in transactions of ≤ 500 rows.
- On any failure: status `FAILED` or `PARTIAL`, save `errorMessage` + `errorDetails`, emit `SYNC_FAILED` notification to admins.

## 17. Test before declaring done

Per module — manually test via curl/Postman:
1. Happy path
2. Auth failure (no session, wrong role)
3. Validation failure (Zod path)
4. DB conflict (duplicate, FK missing)
5. Not-found

Server must `npm run dev` cleanly. Health endpoint must respond.

---

## Quick checklist (per endpoint)

- [ ] Zod schema in `validators.js`
- [ ] Controller `try/catch + next(err)`
- [ ] Service throws `AppError` for business rule violations
- [ ] Auth middleware applied if needed
- [ ] Permission middleware applied for admin writes
- [ ] List endpoints have pagination
- [ ] Sensitive fields stripped from response
- [ ] Indexed columns used in `where`
- [ ] No N+1 (use `include` carefully)
- [ ] Caching considered (read-heavy + slow-change?)
- [ ] Notification emitted if state change matters
- [ ] Manual tests pass: happy, auth-fail, validation-fail, conflict, not-found
