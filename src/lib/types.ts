import type { L } from './i18n';

export type RoleId = 'owner' | 'staff' | 'setup';

export type SimScreen =
  | 'login' | 'dashboard' | 'pos' | 'sales-history' | 'inventory' | 'quotations'
  | 'customers' | 'suppliers' | 'expenses' | 'cashup' | 'reports' | 'staff'
  | 'activity-log' | 'settings' | 'data-location' | 'activation' | 'setup';

export type PermKey =
  | 'sales' | 'discount' | 'price_override' | 'tax_override' | 'credit_sales'
  | 'inventory' | 'customers' | 'quotations' | 'expenses' | 'cashup' | 'reports';

export const ALL_PERMS: PermKey[] = [
  'sales', 'discount', 'price_override', 'tax_override', 'credit_sales',
  'inventory', 'customers', 'quotations', 'expenses', 'cashup', 'reports',
];

export type SimUser = {
  role: 'business_admin' | 'staff';
  name: string;
  username: string;
  permissions: PermKey[];
};

/** A scene is a per-screen preset (e.g. "pay modal open, cart has 3 lines"). */
export type Scene = Record<string, unknown>;

export type Step = {
  id: string;
  screen: SimScreen;
  /** data-spot id to spotlight (omit = whole screen). */
  spot?: string;
  title: L;
  body: L;
  /** Optional "try it" prompt shown when the step is interactive. */
  tryIt?: L;
  /** Optional preset for the screen. */
  scene?: Scene;
  /** Which simulated user drives the shell for this step. */
  user?: SimUser;
};

export type Chapter = {
  id: string;
  title: L;
  steps: Step[];
};

export type RoleTour = {
  id: RoleId;
  name: L;
  tagline: L;
  /** One-paragraph "who is this for" shown on the role card and tour intro. */
  intro: L;
  /** Bullet takeaways for the intro screen. */
  highlights: L[];
  chapters: Chapter[];
  /** Closing screen content. */
  outro: { title: L; body: L; points: L[] };
};

export const OWNER_USER: SimUser = {
  role: 'business_admin', name: 'Ahmed Raza', username: 'ahmed', permissions: [],
};
export const CASHIER_USER: SimUser = {
  role: 'staff', name: 'Bilal Khan', username: 'bilal',
  permissions: ['sales', 'discount', 'credit_sales', 'customers', 'cashup'],
};
export const MANAGER_USER: SimUser = {
  role: 'staff', name: 'Sana Iqbal', username: 'sana',
  permissions: ['sales', 'discount', 'price_override', 'credit_sales', 'inventory', 'customers', 'quotations', 'expenses', 'cashup', 'reports'],
};
