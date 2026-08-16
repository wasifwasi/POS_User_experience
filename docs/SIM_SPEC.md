# Simulated screens — spec for contributors

The tour renders faithful *simulations* of Yarstack Ledger screens inside `TourFrame`
(1180×740, scaled). Each screen is a client component in `src/components/sim/screens/`.

## Contract
```tsx
'use client';
import { useEffect, useState } from 'react';
import { useSim, L2 } from '../SimContext';   // { lang, t, can, money, isAdmin, user, scene, sceneKey, modules, onEvent }
import { SimShell } from '../SimShell';        // sidebar + topbar; wrap page content in it (auth screens don't use it)
import { Ic } from '../icons';
import { ... } from '@/lib/demoData';          // shared dataset — USE IT, don't invent new data
export function XScreen() {
  const { lang, t, can, money, scene, sceneKey } = useSim();
  const [modal, setModal] = useState<...>(null);
  useEffect(() => { /* apply `scene` presets */ setModal((scene.modal as ...) ?? null); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sceneKey]);
  return <SimShell><div className="s-content">…</div></SimShell>;
}
```
- Every string is bilingual inline: `lang === 'ur' ? 'اردو' : 'English'` or `t(L2('English','اردو'))`. Natural, simple shopkeeper Urdu. Numbers stay Latin digits. Wrap Latin codes/numbers in `className="num"` or `"latin"`.
- Add `data-spot="…"` attributes EXACTLY as listed below — the tour spotlights these.
- Use only classes from `src/components/sim/sim.css` (s-card, s-btn, s-badge, s-toolbar, s-pills, s-stat-grid, s-modal-bg/s-modal/s-modal-h/s-modal-b/s-modal-f, s-tiles/s-tile, s-alert, s-check, s-kv, s-tabs, s-form-2, s-empty, s-help, table/th/td …). Inline `style` for one-off layout is fine. Do NOT add global CSS; if you must, add to sim.css under a comment with your screen name.
- Modals: `<div className="s-modal-bg"><div className="s-modal" data-spot="…">…</div></div>` rendered as a sibling INSIDE `<SimShell>` (after the content div) so it covers the whole frame (`.sim` is position:relative).
- Screens must be interactive where the real app is (open modals, toggle checkboxes, type in inputs, live calculations). Buttons that would call a server just update local state / show a success `s-alert`.
- Respect permissions: `can('discount')` etc.; `isAdmin` for admin-only controls. Reference the feature catalog below for exact behaviour.
- `scene` keys per screen are listed below; when `sceneKey` changes, reset local state from `scene`.
- Keep the whole screen inside 1180×740 — content area scrolls (`.s-content` has overflow:auto).

## Spot ids & scene keys per screen

### login (no shell) — `LoginScreen`
spots: login.card, login.username, login.password, login.submit, login.support-link, login.support-code
scene: { support?: boolean (support-code form revealed), error?: 'invalid'|'throttled' }

### dashboard — `DashboardScreen`
spots: dash.kpis, dash.kpi.total, dash.kpi.count, dash.kpi.customers, dash.kpi.avg, dash.chart, dash.top-products, dash.recent, dash.alerts
KPIs today: Total sales Rs 66,178 (+12% from yesterday), Number of sales 23 (+4%), Customers served 9 (−1%), Average sale Rs 2,877 (+8%). Chart = WEEK from demoData (hand-rolled SVG line+area, hover tooltip). Top products today: Earbuds Pro 6 units, Fast Charger 9, Tempered Glass 21, Kurta 4, Samsung A15 1. Recent = SALES completed (top 5) with relative time. Alerts = ITEMS with stock<=reorder ("Out of stock" / "Critical: N left" + red Reorder badge).
scene: {}

### sales-history — `SalesHistoryScreen`
spots: sh.filters, sh.status, sh.table, sh.view (first View button), sh.modal, sh.modal.lines, sh.return, sh.void, sh.print
scene: { openId?: number (opens detail modal for SALES id), status?: 'all'|'completed'|'held'|'voided' }
Detail modal per catalog: lines with Sold qty, Returned qty, per-line return checkbox+qty for completed; Subtotal/Tax/Total/Paid; past returns; actions Close / Print receipt / Void whole sale (confirm text) / Return checked items (prompt reason → show success alert).

### inventory — `InventoryScreen`
spots: inv.search, inv.categories-btn, inv.add, inv.pills, inv.grid, inv.card.low (first low-stock card), inv.modal, inv.modal.barcode, inv.modal.cost, inv.modal.price, inv.modal.reorder, inv.modal.variants-toggle, inv.modal.serials-toggle, inv.variants, inv.serials, inv.categories-modal, inv.barcode-link
scene: { modal?: 'add'|'edit'|'categories', editId?: number, category?: number }
Add/Edit modal fields per catalog. Edit of item 7 (Kurta) shows Variants panel; edit of item 1 (Samsung) shows Serials panel with paste-textarea.

### quotations — `QuotationsScreen`
spots: quo.new, quo.table, quo.convert (first Convert button), quo.modal, quo.modal.lines, quo.modal.discount, quo.modal.note, quo.view, quo.view.pdf, quo.view.sent, quo.convert-modal, quo.convert.amount, quo.convert.method
scene: { modal?: 'new'|'view'|'convert', id?: number }

### customers — `CustomersScreen`
spots: cus.search, cus.add, cus.table, cus.owes (first Owes cell), cus.history-btn (first History button), cus.modal, cus.modal.credit-limit, cus.history, cus.history.stats, cus.history.record-payment, cus.history.adjust, cus.history.ledger, cus.history.purchases
scene: { modal?: 'add'|'edit'|'history', id?: number, recordPayment?: boolean, adjust?: boolean }
Owes badge: danger if owes > creditLimit else warn (0 = plain). History modal: 4 stats, Record payment (needs credit_sales), Adjust balance (admin only, requires reason), ledger table, purchases table.

### suppliers — `SuppliersScreen`
spots: sup.add, sup.table, sup.modal
scene: { modal?: 'add' }

### expenses — `ExpensesScreen`
spots: exp.add, exp.total, exp.table, exp.modal, exp.modal.method, exp.modal.receipt, exp.delete (first delete ✕, admin only)
scene: { modal?: 'add' }

### cashup — `CashupScreen`
spots: cash.opening, cash.preview, cash.counted, cash.note, cash.save, cash.result, cash.history
scene: { opening?: number, counted?: number, saved?: boolean }
Live: cash sales today 41,600, cash expenses today 15,050 → "Your drawer should have about Rs {opening+41600-15050}". Save → result message per catalog (matches / X more / missing X). History = CASHUPS with Result badge.

### reports — `ReportsScreen`
spots: rep.presets, rep.range, rep.export, rep.stats, rep.chart, rep.profit, rep.profit.table, rep.methods, rep.top
scene: { preset?: 'today'|'7d'|'30d' }
Stats 7d: Sales 141, Revenue Rs 497,378, Expenses Rs 80,650, Net Rs 416,728. Profit: COGS Rs 361,900, Gross profit Rs 135,478, Margin 27.2%. Table Item/Qty/Revenue/Cost/Profit from ITEMS. By payment method: cash 62%, card 24%, bank 12%, other 2%. Top items table.

### staff — `StaffScreen`
spots: staff.add, staff.table, staff.perms (first Permissions cell), staff.modal, staff.modal.perms, staff.perm.<key> (each checkbox), staff.modal.active, staff.modal.password
scene: { modal?: 'add'|'edit', id?: number }
Uses STAFF + PERM_LABELS. Edit modal: full name, new password (blank keeps), 11 checkboxes with hint, Account active, Save.

### activity-log — `ActivityLogScreen`
spots: act.search, act.category, act.level, act.count, act.table, act.pager
scene: { level?: 'warn' , category?: string }
Filtering must actually work on ACTIVITY.

### settings — `SettingsScreen`
Tabs (s-tabs) for panels: store, receipt, backups, export, update, data, locations. spots: set.tabs, set.store, set.store.tax, set.store.color, set.store.logo, set.receipt, set.receipt.paper, set.receipt.title, set.receipt.qr, set.receipt.powered, set.receipt.preview (live receipt preview!), set.backups, set.backups.now, set.backups.table, set.backups.restore, set.export, set.update, set.update.check, set.data, set.data.move, set.locations, set.locations.sync
scene: { panel?: 'store'|'receipt'|'backups'|'export'|'update'|'data'|'locations', updateAvailable?: boolean }
Receipt panel shows a live thermal-receipt preview (reuse `.s-receipt`) that reflects toggles (title, logo, tagline, QR, powered-by).

### data-location (no shell) — `DataLocationScreen`
spots: dl.card, dl.path, dl.browse, dl.use
scene: {}

### activation (no shell) — `ActivationScreen`
spots: act.card, act.welcome, act.have-key, act.request, act.request-form, act.request.type, act.pending, act.pending-key, act.key-input, act.activate, act.locked, act.locked.check
scene: { step?: 'welcome'|'request'|'pending'|'activate'|'locked' }
Branded with "POWERED BY Yarstack Solutions · yarstack.com" footer.

### setup (no shell) — `SetupScreen`  (Super Admin one-time setup, pre-filled)
spots: setup.card, setup.client, setup.business, setup.type, setup.modules, setup.tax, setup.receipt, setup.admin, setup.finish
scene: { type?: 'retail'|'clothing'|'mobile_shop'|'restaurant'|'wholesale' }
Selecting business type auto-checks module preset (retail→quotations; clothing→variants+quotations; mobile_shop→variants+serials+quotations; restaurant→quotations; wholesale→variants+quotations). gift_cards & restaurant_tables disabled "(coming soon)".
