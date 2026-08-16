# Yarstack Ledger — Guided Tour

Interactive, bilingual (English + Urdu/RTL) product tour for **Yarstack Ledger**, built to send to
prospective clients (mall shop owners, brand outlets, mobile/clothing shops). First screen: what the
product is + choose a role. Each role gets a step-by-step walkthrough where every screen is a
*working simulation* of the real app (spotlight + narration + "try it" prompts).

Roles / tours:
- **Owner / Business Admin** — 61 steps, every screen (incl. phone/tablet layout and the subscription banner).
- **Cashier / Staff** — 18 steps, shows how permissions shape what staff see (cashier → manager).
- **Installation & Setup** — 15 steps: data folder → licence → warning / grace / renew → super-admin setup (business type sets modules AND units) → first login.

## Run

```bash
npm install
npm run dev        # http://localhost:3000  → /en or /ur
npm run build      # static export → out/  (host anywhere: Vercel, Netlify, S3, or zip & send)
```

URLs: `/en`, `/ur`, `/en/tour/owner`, `/ur/tour/staff`, `/en/tour/setup#s=12` (deep-link to a step).

## Structure

- `src/content/` — tour content (`owner.ts`, `staff.ts`, `setup.ts`), bilingual `{ en, ur }` per step;
  each step points at a simulated screen, a `data-spot` to spotlight, and an optional `scene` preset.
- `src/components/sim/` — faithful simulations of the POS screens (`screens/*`), shared shell,
  `sim.css` (mirrors the real product's warm palette), and `SimContext`.
- `src/components/tour/` — `TourPlayer` (chapters, panel, keyboard ← → Esc, hash deep links) and
  `TourFrame` (scales the 1180×740 sim to fit and draws the spotlight).
- `src/components/site/` — landing page (about, 3-step "how simple", feature ledger, role picker).
- `src/lib/demoData.ts` — one shared sample dataset (items, customers, sales, staff, activity…).
- `docs/SIM_SPEC.md` — contract for adding/adjusting simulated screens and spot ids.

## Editing copy

All client-facing text lives in `src/content/*.ts` (tour) and `src/components/site/Landing.tsx`
(landing) as `{ en: '…', ur: '…' }` pairs. Screen labels live inline in each `screens/*.tsx`.

## QA helpers

`scripts/shot.mjs`, `scripts/sheet.mjs`, `scripts/measure.mjs` — Playwright (system Chrome)
screenshot / contact-sheet / overflow checks used during development. Not shipped.
