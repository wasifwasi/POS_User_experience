# Yarstack Ledger — Guided Tour

## Register
brand

## Product
An interactive, bilingual (English + Urdu, RTL) product tour for **Yarstack Ledger**, an offline-first desktop POS for small retail in Pakistan (mall shops, brand outlets, mobile shops, clothing stores, restaurants, wholesalers). The tour is a standalone Next.js site sent to prospective clients. First screen: what the product is + pick a role. Then a step-by-step visual walkthrough of that role's dashboard, where the client clicks through faithful, working simulations of every screen.

## Target users
- Shopping-mall shop owners and brand owners evaluating a POS — often not technical, often prefer Urdu.
- Their managers and cashiers who will actually operate the register.
- Yarstack's own sales / onboarding staff who send the link and walk clients through it.

## Purpose & desired outcome
Client finishes the tour convinced the product is simple, complete, and made for their shop — and knows exactly what their staff will see. Secondary: works as an onboarding manual after purchase.

## Brand personality
Sturdy · plain-spoken · shopkeeper-practical. Like a well-bound khata (ledger) — dependable, warm, no jargon. Confident, not flashy. Speaks the shopkeeper's language literally (Urdu) and figuratively (udhaar, khata, cash count — never "till variance").

## Anti-references
- Generic SaaS landing (cream bg, gradient text, identical icon cards, "01/02/03" eyebrows).
- Editorial serif magazine aesthetics.
- Bank / fintech navy-and-gold.
- Anything that looks like a template rather than a demo of a real product.

## Design principles
1. **Show, don't describe.** Every feature is shown as a working simulated screen with a spotlight, not a bullet list.
2. **The product is the hero.** Site chrome stays quiet; the simulated POS screens carry the visuals. The POS's own burnt-orange (#c2410c ≈ oklch(0.55 0.17 45)) is the brand color of the site too.
3. **Urdu is first-class.** Nastaliq type, RTL mirrored layout, natural Urdu copy — not a translation afterthought.
4. **One idea per step.** Short narration, one spotlight, one "try it" affordance.
5. **Faithful to the real app.** Labels, flows, permissions, and error messages match the actual codebase.

## Accessibility & Inclusion
WCAG AA. Keyboard-navigable tour (←/→ steps, Esc exits). Reduced-motion respected. Large tap targets (client may open on a phone). Both languages have equal content parity.
