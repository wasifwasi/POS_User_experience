'use client';
import { createContext, useContext } from 'react';
import type { Lang, L } from '@/lib/i18n';
import { pick, money as fmtMoney } from '@/lib/i18n';
import type { SimUser, SimScreen, PermKey, Scene } from '@/lib/types';
import { OWNER_USER } from '@/lib/types';

export type SimCtx = {
  lang: Lang;
  user: SimUser;
  screen: SimScreen;
  /** Step id — screens reset their local state when this changes. */
  sceneKey: string;
  scene: Scene;
  modules: { quotations: boolean; item_variants: boolean; serial_tracking: boolean; multi_location: boolean };
  /** Sidebar navigation inside the sim (optional; the tour may ignore it). */
  navigate?: (s: SimScreen) => void;
  /** Called by screens when the user does something notable (for "try it" feedback). */
  onEvent?: (name: string) => void;
};

export const SimContext = createContext<SimCtx>({
  lang: 'en', user: OWNER_USER, screen: 'dashboard', sceneKey: '', scene: {},
  modules: { quotations: true, item_variants: true, serial_tracking: true, multi_location: false },
});

export function useSim() {
  const ctx = useContext(SimContext);
  const t = (l: L | string) => pick(l, ctx.lang);
  const can = (p: PermKey) => ctx.user.role === 'business_admin' || ctx.user.permissions.includes(p);
  const money = (n: number) => fmtMoney(n, ctx.lang);
  const isAdmin = ctx.user.role === 'business_admin';
  return { ...ctx, t, can, money, isAdmin };
}

/** Bilingual literal helper for inline strings. */
export const L2 = (en: string, ur: string): L => ({ en, ur });
