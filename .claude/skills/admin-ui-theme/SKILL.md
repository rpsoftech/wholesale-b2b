---
name: admin-ui-theme
description: Apply the RP GOLD admin panel design system — pale-blue frosted-glass theme with gold brand accents — to any new or modified admin UI. Trigger automatically whenever creating, modifying, or styling any React component or page that lives under `client/src/pages/admin/`, `client/src/components/AdminLayout/`, or any new screen mounted inside `AdminLayout`. Also trigger when the user asks for "new admin page", "admin screen", "form", "table", "list page", "dialog/modal in admin", "dashboard widget", or any UI work inside the admin panel. Do NOT trigger for the storefront/customer-facing client.
---

# RP GOLD Admin UI Theme

Every admin screen uses a **pale-blue frosted-glass system with gold brand accents**. Follow it exactly — do not invent new card styles, gradients, or color tokens.

The reference design was approved by the user on 2026-05-13 (frosted-glass base) and brand-finalised on 2026-05-14 (RP GOLD identity layered in). Earlier attempts using saturated sky-100/blue-50 gradients, solid-white cards, two-tier sidebars with icon rails, harsh slate borders, or pure-blue branding were all rejected.

---

## 0. Brand identity — RP GOLD

The real business is **RP GOLD** — a wholesale gold-jewellery house. The repo name `kuyer-sah-b2b` is legacy.

- **Wordmark:** "RP GOLD" in **Marcellus** serif font (loaded from Google Fonts in `client/index.html`). Apply via the `marcellus` utility class.
- **Wordmark gradient:** `bg-gradient-to-br from-amber-500 via-yellow-600 to-amber-700 bg-clip-text text-transparent`. On dark/glass surfaces use the lighter `from-amber-200 via-yellow-500 to-amber-700`.
- **Logo mark:** an inline SVG of a gold R-in-circle motif. Reference implementations: `RPGoldMark` in [AdminLogin.jsx](client/src/pages/admin/AdminLogin.jsx), and the smaller sidebar variant in [Sidebar.jsx](client/src/components/AdminLayout/Sidebar.jsx). Copy the existing SVG; don't re-author from scratch.
- **Tagline (pre-auth):** "Bullion · Jewellery · Wholesale" — uppercase, letter-spaced.
- **Page title:** `RP Gold · Admin` (set in `index.html`).

### Where gold is allowed vs where blue rules

| Surface                                                              | Use                                       |
| -------------------------------------------------------------------- | ----------------------------------------- |
| Pre-auth pages (login, OTP, forgot-password, KYC pending)            | **Gold-led**: gold logo, gold buttons, gold focus rings, gold accent lines |
| `AdminLayout` ambient decorations (blurred radial glows + concentric arcs) | **Gold-led**: subtle amber/yellow at low opacity |
| Sidebar logo + wordmark + small markers (section dots, active indicator stripe, footer divider) | **Gold-led**: thin gradient accents       |
| Jewellery-context widgets (live gold rate card, metal-purity selectors, weight badges, the `Au` tile) | **Gold-led**: communicates the metal      |
| **Primary CTA buttons** across all admin pages (New X, Save, Apply, Review, dialog confirm-style actions) | **Gold-led**: the `.admin-cta` gold gradient — same as the admin login "Continue" button |
| Status pills, KPIs, charts, active tab/nav background, focus states for forms inside admin | **Blue stays**: per the original system   |

Rule of thumb: gold = brand chrome, decorative ambient, **and the primary CTA button**. Blue = operational state (active tabs, KPIs, charts, focus rings). Never make a status pill gold; never use blue gradients for the wordmark. (Updated 2026-05-20 — the user moved primary CTAs to gold; earlier this rule kept them blue.)

---

## 1. The utility classes (defined in `client/src/index.css`)

Use these for **every** surface inside `/admin/*`. Do not write inline `bg-white/X backdrop-blur-Y` combinations — use the utilities so the look stays uniform.

| Class           | Where to use                                                          |
| --------------- | --------------------------------------------------------------------- |
| `.admin-bg`     | Page background (already on `AdminLayout`; don't reapply on pages).   |
| `.admin-card`   | Primary card panels: stat cards, list/table containers, chart panels. |
| `.admin-glass`  | Inputs, the search bar, icon-buttons in the topbar, **secondary buttons**. |
| `.admin-active` | Active nav item, selected row, current tab.                           |
| `.admin-cta`    | **Primary CTA buttons** (gold gradient). New X / Save / Apply / Review / dialog confirm. White text — don't add `text-slate-*`. |

The frosted classes are translucent with `backdrop-filter: blur(...)` so the blue gradient shows through. `.admin-cta` is the solid gold gradient. Solid `bg-white` defeats the look.

---

## 2. Layout rules

- Every authenticated admin route mounts inside `AdminLayout` (`client/src/components/AdminLayout/AdminLayout.jsx`). Don't build a custom layout — add new routes under `<Route path="/admin">` in `App.jsx`.
- `AdminLayout` paints `admin-bg` on the root plus an **ambient gold decoration layer** (3 blurred radial glows + 2 sets of concentric gold arcs at ~10% opacity). Don't re-paint this on individual pages.
- The sidebar is a single 260px panel. **Never** add an icon-rail / two-tier sidebar. It shows: RP GOLD logo + wordmark with a thin gold hairline under it · grouped nav sections (each section gets a tiny gold dot before its label — brighter when that section contains the active route) · active `NavItem` gets a 3px gold gradient bar on the left edge and an amber icon · footer with version line preceded by a gold dot and a faint gold hairline above.
- Sidebar is responsive via the `SidebarCtx` provider exported from `AdminLayout.jsx`. Use `useSidebar()` if a child component needs to open/close the mobile drawer. On `lg+` it's a static column; below `lg` it's a `translate-x` drawer with a blurred backdrop.
- Topbar has a fixed pattern: hamburger (mobile) → search → messages popover (sm+) → notifications popover with red counter → profile popover (avatar + name + role on md+, dropdown with My Profile / Settings / Help / Logout). Don't add a separate user menu — extend the existing profile popover.
- Page content area uses `px-4 sm:px-6 pb-8 pt-2` (already set on `<main>`). Pages should not add their own outer padding.

---

## 3. Typography & tokens

- **Default font:** Poppins, applied via `.poppins` on the layout root. Don't import or apply other fonts inside admin pages.
- **Brand font:** Marcellus serif (loaded in `index.html`, available via the `marcellus` utility class). Use **only** for: the "RP GOLD" wordmark, big numerals in jewellery-context widgets (live gold rate, OTP input boxes on login), and pre-auth hero headlines. Do **not** use it for body copy, form labels, or table data inside admin pages.
- **Section headers** (above cards / table heads / popover titles): `text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400`.
- **Card titles:** `text-sm font-semibold text-slate-800`.
- **Large stat numbers:** `text-3xl font-semibold text-slate-800`.
- **Body text:** `text-sm text-slate-600` (secondary) or `text-slate-700` / `text-slate-800` (emphasis).
- **Helper / meta text:** `text-xs text-slate-500` or `text-[11px] text-slate-400`.

---

## 4. Colors

| Purpose      | Class                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Primary blue | `text-blue-600` / `bg-blue-500` (links, active tab/segment state, operational accents). Gradient avatars: `from-blue-400 to-blue-600`. |
| Brand gold   | `text-amber-700` / `bg-amber-500`. **Primary CTA button: the `.admin-cta` class** (gold gradient — see Section 1 & 5). Wordmark gradient: `from-amber-500 via-yellow-600 to-amber-700`. Logo gradient (dark): `from-amber-200 via-yellow-500 to-amber-700`. Soft tile: `bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-200`. |
| Success      | `text-emerald-500` / `text-emerald-600` / `bg-emerald-500`.                                      |
| Warning      | `text-amber-500` / `bg-amber-400` (functional warning chips — distinct from brand gold).         |
| Danger       | `text-red-500` / `text-red-600` / `bg-red-500`.                                                  |
| Neutral text | `text-slate-400` (muted) → `text-slate-500` → `text-slate-600` → `text-slate-700` → `text-slate-800`. |

Do not use `gray-*`. Do not use `sky-*` or `indigo-*` for accents — stick to `blue-*` for action, `amber-*` for brand only.

---

## 5. Component patterns

### Card

```jsx
<div className="admin-card rounded-2xl">
  <div className="flex items-center justify-between px-4 sm:px-6 pt-5 pb-3">
    <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
      Section title
    </h3>
    <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
      Action <ChevronRight className="h-4 w-4" />
    </button>
  </div>
  <div className="px-4 sm:px-6 pb-6">{/* body */}</div>
</div>
```

Always pair `px-6` with `px-4 sm:px-6` so phones don't hug edges.

### Tables / lists (always responsive)

- `md+`: CSS grid table — `grid-cols-[...]`, column headers in `text-xs font-medium text-slate-400`, rows separated by `border-b border-white/60` (never slate borders).
- `<md`: stacked card list — name + meta on top, chips wrap, primary action on the right.
- Wrap both in the same `admin-card`. Pattern: `<div className="hidden md:block">…desktop grid…</div>` + `<div className="md:hidden">…mobile cards…</div>`.

### Form inputs

```jsx
<input className="admin-glass w-full rounded-2xl py-3 px-4 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-100 transition" />
```

Don't use shadcn `<Input>` default styling inside admin — it's white and breaks the glass theme. Either wrap it with `admin-glass` + `rounded-2xl` or use a plain `<input>` styled as above.

### Buttons

- **Primary action (CTA):** `admin-cta rounded-2xl px-4 py-2.5 text-sm font-medium` — the gold gradient. `.admin-cta` already sets white text; don't add `text-slate-*` or `bg-blue-*`.
- **Secondary / utility:** `admin-glass rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80`.
- **Semantic action buttons** (in dialogs — approve / reject / etc.): keep semantic — `bg-emerald-500` (approve), `bg-red-500` (reject/destructive), `bg-amber-500` (warning/resubmit). Gold `.admin-cta` is for the generic primary CTA, not the semantic decision pair.
- **Ghost:** `text-sm font-medium text-slate-600 hover:text-blue-600` (used for "Full list →", "See all" in card headers).

### Status chips

```jsx
<span className="inline-flex items-center rounded-md border bg-white px-2.5 py-1 text-xs font-medium border-emerald-400 text-emerald-600">
  Low
</span>
```

Color map: Low → emerald, Medium → blue, High → red, Pending → amber. Always border + text-color + `bg-white`.

### Avatars

- Initials only (use the local `getInitials(name)` helper pattern).
- Self / admin avatars: gradient `from-blue-400 to-blue-600` with white text.
- Other users: pastel solid backgrounds — `bg-orange-200`, `bg-amber-200`, `bg-rose-200`, `bg-blue-200`, `bg-purple-200`. Text is `text-slate-700`.
- Online dot: `h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white/70` positioned bottom-right.

### Popovers / dropdowns

Always use `<Popover>` from `client/src/components/ui/popover`. Apply `admin-card rounded-2xl border-0 p-0` on `<PopoverContent>` so the panel matches the rest of the surface. Internal dividers are `border-b border-white/40`.

### Dialogs / modals

Use `<Dialog>` from `client/src/components/ui/dialog`. The dialog body should be `admin-card rounded-2xl` (override the default white). Title row: `text-base font-semibold text-slate-800`.

### Toasts

Use the existing `sonner` toast. No styling overrides needed — the default sits on top of the bg fine.

---

## 6. Hard "don'ts"

- ❌ Don't use solid white cards (`bg-white`) inside admin pages — kills the frosted look.
- ❌ Don't introduce new gradient colors. Allowed gradients: `.admin-bg` page gradient · `from-blue-400 to-blue-600` (admin avatars) · the three approved gold gradients in Section 0 · the layout's ambient amber/yellow radial blobs.
- ❌ Don't use `border-gray-200` / `border-slate-200` for dividers — use `border-white/40` or `border-white/60`.
- ❌ Don't use shadow utilities like `shadow-md` / `shadow-lg` — the utility classes already include the correct soft blue shadow.
- ❌ Don't add `rounded-lg` to cards — admin uses `rounded-2xl` for cards / inputs / buttons. Small chips can use `rounded-md`.
- ❌ Don't reintroduce the icon-rail / two-tier sidebar with avatar + MAIN/MESSAGES icons.
- ❌ Don't recolour a **status pill**, **active KPI number**, or any **chart series** in gold. (The **primary CTA button** IS gold — use `.admin-cta`. Operational state — tabs, KPIs, charts — stays blue/emerald/red.)
- ❌ Don't render "RP GOLD" in sans-serif or in solid amber. The wordmark **must** use the Marcellus serif class and the approved gradient.
- ❌ Don't re-author the RP GOLD logo SVG — reuse the `RPGoldMark` from `AdminLogin.jsx` or the inline copy in `Sidebar.jsx`.
- ❌ Don't build a custom topbar on individual pages — extend the shared one.

---

## 7. Quick checklist before declaring a page done

1. Page mounts inside `AdminLayout` (added as `<Route>` under `/admin`)?
2. Every card uses `admin-card rounded-2xl`?
3. Primary CTA buttons use `admin-cta` (gold); secondary buttons/inputs use `admin-glass`?
4. Section headers use the uppercase 0.18em tracking style?
5. Tables have both a desktop grid version (`hidden md:block`) and a mobile card version (`md:hidden`)?
6. Padding pattern is `px-4 sm:px-6`?
7. Build still passes (`cd client && npx vite build`)?
8. No `bg-white`, no `border-slate-200`, no `gray-*` classes anywhere on the page?

If any check fails, fix before reporting the work complete.
