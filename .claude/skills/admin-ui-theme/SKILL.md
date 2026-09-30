---
name: admin-ui-theme
description: Apply the RP GOLD admin panel design system — ivory canvas, espresso-ink sidebar and antique-gold accents, matching the storefront — to any new or modified admin UI. Trigger automatically whenever creating, modifying, or styling any React component or page that lives under `client/src/pages/admin/`, `client/src/components/AdminLayout/`, or any new screen mounted inside `AdminLayout`. Also trigger when the user asks for "new admin page", "admin screen", "form", "table", "list page", "dialog/modal in admin", "dashboard widget", or any UI work inside the admin panel. Do NOT trigger for the storefront/customer-facing client.
---

# RP GOLD Admin UI Theme

The admin panel shares the **storefront palette**: ivory paper, espresso ink, antique gold. Re-themed on 2026-09-29 at the user's request ("admin ko home page ke theme & color ke according"). The earlier pale-blue frosted-glass system is **retired** — never reintroduce `blue-*`, `sky-*`, glass blur cards, or the bright `amber-*`/`yellow-*` golds.

## 1. Palette tokens (defined in `client/src/index.css` `@theme`)

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | #1b1611 | Sidebar, primary buttons, headings, avatars, active segments |
| `ink-soft` | #2a231b | Hover on ink |
| `gold` | #9a7431 | Accent text, links, icons, active labels |
| `gold-bright` | #c9a35a | Accents on dark (sidebar), highlights |
| `gold-pale` | #e9d9b8 | Soft fills, rings |
| `ivory` | #faf6ef | Page canvas, input fill, hover rows |
| `champagne` | #f3ebdd | Icon tiles, selected/active fills |
| `line` | #e8dfd0 | All borders & dividers |
| `muted-ink` | #6f655a | Secondary / meta text |

Text scale: `text-ink` (headings/emphasis) → `text-ink/80` (body) → `text-muted-ink` (secondary) → `text-muted-ink/70` (meta, placeholders).
Semantic status colours stay: `emerald-*` success/approve, `red-*`/`rose-*` danger/reject. Pastel initials avatars (`rose-200`, `purple-200`, `orange-200`) are allowed for *other* people. **Do not use** `slate-*`, `gray-*`, `blue-*`, `sky-*`, `indigo-*`, `amber-*`, `yellow-*` in admin.

## 2. Utility classes (in `index.css`)

| Class | Look | Where |
| --- | --- | --- |
| `.admin-bg` | ivory gradient | Layout root only (already on `AdminLayout`) |
| `.admin-card` | white, `line` border, soft warm shadow | Every card / table container / popover / dialog body |
| `.admin-glass` | white, `line` border | Inputs, search, icon buttons, secondary buttons |
| `.admin-active` | champagne fill + gold-pale inset ring | Active tab / segment / selected row |
| `.admin-cta` | ink, turns antique gold on hover | Primary CTA (New X, Save, Apply, confirm) |
| `.btn-gold` | antique-gold gradient | Hero-style CTAs only (admin login "Continue") |

## 3. Layout

- All admin routes mount inside `AdminLayout` (`client/src/components/AdminLayout/`). Pages add no outer padding (main has `px-4 sm:px-6 lg:px-8 pt-4 pb-10`).
- **Sidebar** is a single 264px `bg-ink` panel: `RPGoldMark` + `GoldWordmark` (from `components/brand/Brand.jsx`), section labels `text-[10px] uppercase tracking-[0.24em] text-white/35` (`text-gold-bright` when the section holds the active route), items `text-white/60` → hover `bg-white/[0.05]` → active `bg-white/[0.09] text-white` with a 3px `bg-gold-bright` bar on the left edge and a `text-gold-bright` icon. Badges: `bg-rose-500` (inactive) / `bg-gold-bright text-ink` (active). Never add an icon rail.
- Topbar pattern is fixed (hamburger → title → search → rate chip → messages → notifications → profile). Extend it, don't fork it.

## 4. Typography

- Body: Poppins (`.poppins` on the layout root). Marcellus (`marcellus`) only for the wordmark, page titles in the topbar, big jewellery numerals (rates, GMV).
- Section headers: `text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-ink/70`.
- Card titles `text-sm font-semibold text-ink`; stat numbers `text-3xl font-semibold text-ink`.

## 5. Components

- **Card:** `admin-card rounded-xl` with `px-4 sm:px-6` inner padding.
- **Table:** desktop grid (`hidden md:block`) + mobile stacked cards (`md:hidden`); header `text-xs font-medium text-muted-ink/70`; rows `border-b border-line`, hover `hover:bg-ivory`.
- **Input:** `admin-glass w-full rounded-xl py-3 px-4 text-sm text-ink/80 placeholder:text-muted-ink/70 outline-none focus:ring-2 focus:ring-gold/20`.
- **Buttons:** primary `admin-cta rounded-xl px-4 py-2.5 text-sm font-medium`; secondary `admin-glass rounded-xl … text-ink/80 hover:bg-ivory`; ghost `text-muted-ink hover:text-gold`; semantic approve/reject keep emerald/red.
- **Status chips:** `rounded-md border bg-white px-2.5 py-1 text-xs font-medium` + colour: success emerald, danger red, neutral/medium `border-gold-bright text-gold`.
- **Own avatar:** `bg-ink text-white` (or `text-gold-bright`). Icon tiles: `bg-champagne text-gold`.
- **Popovers / dialogs:** `admin-card rounded-xl border-0 p-0`, dividers `border-line`.

## 6. Radius

Cards, inputs, buttons: `rounded-xl` (12px). Chips `rounded-md`, pills `rounded-full`. No `rounded-2xl`/`rounded-3xl` — the user asked for less rounding site-wide.

## 7. Checklist

1. Mounted under `/admin` in `App.jsx`, inside `AdminLayout`?
2. Cards `admin-card rounded-xl`; inputs/secondary `admin-glass`; primary `admin-cta`?
3. No `slate/gray/blue/sky/indigo/amber/yellow` classes; borders use `border-line`?
4. Desktop grid + mobile card versions for tables?
5. `cd client && npx vite build` passes?
