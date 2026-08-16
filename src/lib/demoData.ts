// Shared demo dataset for every simulated screen. Bilingual where a human
// reads it; ids/codes stay Latin. Prices in PKR.
import type { L } from './i18n';
import type { PermKey } from './types';

export type Category = { id: number; name: L; tax?: number };
export const CATEGORIES: Category[] = [
  { id: 1, name: { en: 'Mobiles', ur: 'موبائل' } },
  { id: 2, name: { en: 'Accessories', ur: 'لوازمات' } },
  { id: 3, name: { en: 'Clothing', ur: 'کپڑے' } },
  { id: 4, name: { en: 'Grocery', ur: 'گروسری' }, tax: 0 },
];

export type Item = {
  id: number; name: L; sku: string; barcode: string; category: number;
  cost: number; price: number; stock: number; reorder: number; unit?: string;
  hasVariants?: boolean; trackSerials?: boolean; color: string;
  variants?: { id: number; name: string; price: number; stock: number }[];
  serials?: { serial: string; status: 'in_stock' | 'sold' }[];
};
export const ITEMS: Item[] = [
  { id: 1, name: { en: 'Samsung A15 (128GB)', ur: 'سام سنگ A15 (128GB)' }, sku: 'MOB-A15', barcode: '880609200001', category: 1, cost: 39500, price: 43999, stock: 6, reorder: 3, trackSerials: true, color: '#3b5bdb',
    serials: [{ serial: '356789012345671', status: 'in_stock' }, { serial: '356789012345672', status: 'in_stock' }, { serial: '356789012345673', status: 'sold' }] },
  { id: 2, name: { en: 'Infinix Hot 40i', ur: 'انفینکس Hot 40i' }, sku: 'MOB-H40', barcode: '880609200002', category: 1, cost: 26000, price: 28499, stock: 2, reorder: 3, trackSerials: true, color: '#0b7285',
    serials: [{ serial: '351122334455661', status: 'in_stock' }, { serial: '351122334455662', status: 'in_stock' }] },
  { id: 3, name: { en: 'Fast Charger 25W', ur: 'فاسٹ چارجر 25W' }, sku: 'ACC-CH25', barcode: '880609200003', category: 2, cost: 650, price: 1200, stock: 34, reorder: 10, color: '#c2410c' },
  { id: 4, name: { en: 'Tempered Glass', ur: 'ٹیمپرڈ گلاس' }, sku: 'ACC-TG', barcode: '880609200004', category: 2, cost: 80, price: 300, stock: 120, reorder: 30, color: '#5c940d' },
  { id: 5, name: { en: 'Silicone Case', ur: 'سلیکون کور' }, sku: 'ACC-CASE', barcode: '880609200005', category: 2, cost: 150, price: 450, stock: 0, reorder: 15, color: '#862e9c' },
  { id: 6, name: { en: 'Earbuds Pro', ur: 'ایئر بڈز پرو' }, sku: 'ACC-EB', barcode: '880609200006', category: 2, cost: 2100, price: 3499, stock: 9, reorder: 5, color: '#e8590c' },
  { id: 7, name: { en: 'Kurta (Cotton)', ur: 'کرتا (کاٹن)' }, sku: 'CLO-KUR', barcode: '880609200007', category: 3, cost: 1400, price: 2650, stock: 21, reorder: 8, hasVariants: true, color: '#a61e4d',
    variants: [{ id: 71, name: 'Blue / M', price: 2650, stock: 7 }, { id: 72, name: 'Blue / L', price: 2650, stock: 6 }, { id: 73, name: 'White / L', price: 2850, stock: 8 }] },
  { id: 8, name: { en: 'Lawn 3-piece', ur: 'لان تھری پیس' }, sku: 'CLO-LAWN', barcode: '880609200008', category: 3, cost: 2900, price: 4990, stock: 4, reorder: 5, hasVariants: true, color: '#1971c2',
    variants: [{ id: 81, name: 'Print A', price: 4990, stock: 2 }, { id: 82, name: 'Print B', price: 4990, stock: 2 }] },
  { id: 9, name: { en: 'Cooking Oil 1L', ur: 'کوکنگ آئل 1 لیٹر' }, sku: 'GRO-OIL', barcode: '880609200009', category: 4, cost: 520, price: 590, stock: 48, reorder: 12, color: '#e67700' },
  { id: 10, name: { en: 'Basmati Rice', ur: 'باسمتی چاول' }, sku: 'GRO-RICE', barcode: '880609200010', category: 4, cost: 310, price: 360, stock: 75, reorder: 20, unit: 'kg', color: '#2b8a3e' },
  { id: 11, name: { en: 'Fabric (per meter)', ur: 'کپڑا (فی میٹر)' }, sku: 'CLO-FAB', barcode: '880609200011', category: 3, cost: 380, price: 650, stock: 140, reorder: 30, unit: 'meter', color: '#6741d9' },
  { id: 12, name: { en: 'Power Bank 10000', ur: 'پاور بینک 10000' }, sku: 'ACC-PB', barcode: '880609200012', category: 2, cost: 1900, price: 2999, stock: 3, reorder: 5, color: '#087f5b' },
];

export type Customer = { id: number; name: string; phone: string; email?: string; address?: L; owes: number; creditLimit: number; spent: number; orders: number };
export const WALK_IN: Customer = { id: 0, name: 'Walk-in Customer', phone: '', owes: 0, creditLimit: 0, spent: 0, orders: 0 };
export const CUSTOMERS: Customer[] = [
  { id: 1, name: 'Usman Traders', phone: '0300-1234567', email: 'usman@traders.pk', address: { en: 'Shop 12, Gulberg', ur: 'دکان 12، گلبرگ' }, owes: 18500, creditLimit: 50000, spent: 412000, orders: 38 },
  { id: 2, name: 'Fatima Noor', phone: '0321-9876543', address: { en: 'DHA Phase 5', ur: 'ڈی ایچ اے فیز 5' }, owes: 0, creditLimit: 20000, spent: 96500, orders: 12 },
  { id: 3, name: 'Hamza Ali', phone: '0333-5551234', owes: 26200, creditLimit: 25000, spent: 154000, orders: 21 },
  { id: 4, name: 'Zainab Boutique', phone: '0345-1112223', email: 'hello@zainab.pk', owes: 4200, creditLimit: 30000, spent: 288000, orders: 44 },
];
export const SUPPLIERS = [
  { id: 1, name: 'Karachi Mobile Hub', phone: '021-34567890', email: 'sales@kmh.pk', address: { en: 'Saddar, Karachi', ur: 'صدر، کراچی' } },
  { id: 2, name: 'Al-Noor Textiles', phone: '042-35678901', address: { en: 'Azam Cloth Market, Lahore', ur: 'اعظم کلاتھ مارکیٹ، لاہور' } },
  { id: 3, name: 'Metro Cash & Carry', phone: '0800-63876', address: { en: 'Thokar, Lahore', ur: 'ٹھوکر، لاہور' } },
];

export type Sale = { id: number; invoice: string; date: string; time: string; status: 'completed' | 'held' | 'voided'; total: number; customer?: string; lines: { item: L; qty: number; unit?: string; price: number; returned?: number }[]; paid: number; method: 'cash' | 'card' | 'bank_transfer' | 'other' };
export const SALES: Sale[] = [
  { id: 101, invoice: 'INV-20260816-0007', date: '2026-08-16', time: '14:22', status: 'completed', total: 4699, customer: 'Fatima Noor', paid: 4699, method: 'cash', lines: [{ item: ITEMS[5].name, qty: 1, price: 3499 }, { item: ITEMS[2].name, qty: 1, price: 1200 }] },
  { id: 100, invoice: 'INV-20260816-0006', date: '2026-08-16', time: '13:48', status: 'completed', total: 43999, paid: 43999, method: 'card', lines: [{ item: ITEMS[0].name, qty: 1, price: 43999 }] },
  { id: 99, invoice: 'INV-20260816-0005', date: '2026-08-16', time: '12:30', status: 'held', total: 5300, paid: 0, method: 'cash', lines: [{ item: ITEMS[6].name, qty: 2, price: 2650 }] },
  { id: 98, invoice: 'INV-20260816-0004', date: '2026-08-16', time: '11:15', status: 'completed', total: 1500, paid: 1500, method: 'cash', lines: [{ item: ITEMS[3].name, qty: 5, price: 300 }] },
  { id: 97, invoice: 'INV-20260816-0003', date: '2026-08-16', time: '10:41', status: 'completed', total: 9980, customer: 'Zainab Boutique', paid: 9980, method: 'bank_transfer', lines: [{ item: ITEMS[7].name, qty: 2, price: 4990 }] },
  { id: 96, invoice: 'INV-20260816-0002', date: '2026-08-16', time: '10:05', status: 'voided', total: 590, paid: 0, method: 'cash', lines: [{ item: ITEMS[8].name, qty: 1, price: 590 }] },
  { id: 95, invoice: 'INV-20260816-0001', date: '2026-08-16', time: '09:32', status: 'completed', total: 6500, customer: 'Usman Traders', paid: 4000, method: 'cash', lines: [{ item: ITEMS[10].name, qty: 10, unit: 'meter', price: 650, returned: 2 }] },
  { id: 94, invoice: 'INV-20260815-0011', date: '2026-08-15', time: '18:10', status: 'completed', total: 28499, paid: 28499, method: 'cash', lines: [{ item: ITEMS[1].name, qty: 1, price: 28499 }] },
];

export const WEEK = [
  { day: { en: 'Sun', ur: 'اتوار' }, total: 61200 },
  { day: { en: 'Mon', ur: 'پیر' }, total: 48750 },
  { day: { en: 'Tue', ur: 'منگل' }, total: 72300 },
  { day: { en: 'Wed', ur: 'بدھ' }, total: 55900 },
  { day: { en: 'Thu', ur: 'جمعرات' }, total: 88400 },
  { day: { en: 'Fri', ur: 'جمعہ' }, total: 104650 },
  { day: { en: 'Sat', ur: 'ہفتہ' }, total: 66178 },
];

export type Expense = { id: number; date: string; category: L; method: string; note: L; amount: number; by: string; receipt?: boolean };
export const EXPENSES: Expense[] = [
  { id: 1, date: '2026-08-16', category: { en: 'Utilities', ur: 'یوٹیلیٹی' }, method: 'cash', note: { en: 'Electricity bill (Aug)', ur: 'بجلی کا بل (اگست)' }, amount: 14200, by: 'ahmed', receipt: true },
  { id: 2, date: '2026-08-16', category: { en: 'Supplies', ur: 'سامان' }, method: 'cash', note: { en: 'Shopping bags, tape', ur: 'شاپنگ بیگ، ٹیپ' }, amount: 850, by: 'bilal' },
  { id: 3, date: '2026-08-15', category: { en: 'Rent', ur: 'کرایہ' }, method: 'bank_transfer', note: { en: 'Shop rent (Aug)', ur: 'دکان کا کرایہ (اگست)' }, amount: 65000, by: 'ahmed', receipt: true },
  { id: 4, date: '2026-08-14', category: { en: 'Transport', ur: 'ٹرانسپورٹ' }, method: 'cash', note: { en: 'Stock pickup rickshaw', ur: 'مال لانے کا رکشہ' }, amount: 600, by: 'sana' },
];

export const QUOTES = [
  { id: 1, no: 'QUO-20260816-0002', customer: 'Zainab Boutique', date: '2026-08-16', validUntil: '2026-08-30', status: 'draft' as const, total: 53000, note: { en: 'Bulk lawn order — prices valid 2 weeks', ur: 'لان کا بلک آرڈر — قیمتیں 2 ہفتے تک' }, lines: [{ item: ITEMS[7].name, qty: 10, price: 4990 }, { item: ITEMS[6].name, qty: 2, price: 2650 }] },
  { id: 2, no: 'QUO-20260815-0001', customer: 'Usman Traders', date: '2026-08-15', validUntil: '2026-08-25', status: 'sent' as const, total: 87998, note: { en: '', ur: '' }, lines: [{ item: ITEMS[0].name, qty: 2, price: 43999 }] },
  { id: 3, no: 'QUO-20260810-0003', customer: 'Walk-in', date: '2026-08-10', validUntil: '2026-08-14', status: 'converted' as const, total: 6000, note: { en: '', ur: '' }, lines: [{ item: ITEMS[2].name, qty: 5, price: 1200 }] },
];

export const CASHUPS = [
  { date: '2026-08-15', opening: 5000, expected: 47950, counted: 47950 },
  { date: '2026-08-14', opening: 5000, expected: 39100, counted: 38600 },
  { date: '2026-08-13', opening: 5000, expected: 52400, counted: 52700 },
];

export type StaffRow = { id: number; username: string; name: string; permissions: PermKey[]; active: boolean };
export const STAFF: StaffRow[] = [
  { id: 1, username: 'bilal', name: 'Bilal Khan', permissions: ['sales', 'discount', 'credit_sales', 'customers', 'cashup'], active: true },
  { id: 2, username: 'sana', name: 'Sana Iqbal', permissions: ['sales', 'discount', 'price_override', 'credit_sales', 'inventory', 'customers', 'quotations', 'expenses', 'cashup', 'reports'], active: true },
  { id: 3, username: 'tariq', name: 'Tariq Mehmood', permissions: ['sales'], active: false },
];

export const PERM_LABELS: Record<PermKey, { label: L; hint: L }> = {
  sales: { label: { en: 'Sales register', ur: 'سیلز رجسٹر' }, hint: { en: 'Open the register and make sales', ur: 'رجسٹر کھول کر فروخت کر سکے' } },
  discount: { label: { en: 'Apply discounts at checkout', ur: 'چیک آؤٹ پر رعایت دے سکے' }, hint: { en: 'Per-line discounts', ur: 'ہر آئٹم پر رعایت' } },
  price_override: { label: { en: 'Override item price at checkout', ur: 'قیمت تبدیل کر سکے' }, hint: { en: 'Also allows custom (ad-hoc) items', ur: 'حسبِ ضرورت آئٹم بھی بیچ سکے' } },
  tax_override: { label: { en: 'Change tax rate at checkout', ur: 'ٹیکس کی شرح بدل سکے' }, hint: { en: 'Per-sale tax override', ur: 'ایک فروخت کے لیے ٹیکس بدلنا' } },
  credit_sales: { label: { en: 'Sell on credit (udhaar) & record payments', ur: 'ادھار بیچے اور وصولی درج کرے' }, hint: { en: 'Only for real customers with a credit limit', ur: 'صرف اُن گاہکوں کے لیے جن کی حد مقرر ہو' } },
  inventory: { label: { en: 'Inventory', ur: 'انوینٹری' }, hint: { en: 'Add / edit items and stock', ur: 'آئٹم اور اسٹاک شامل/ترمیم' } },
  customers: { label: { en: 'Customers & suppliers', ur: 'گاہک اور سپلائرز' }, hint: { en: 'Manage contacts', ur: 'رابطے سنبھالے' } },
  quotations: { label: { en: 'Quotations', ur: 'کوٹیشنز' }, hint: { en: 'Create and convert quotes', ur: 'کوٹیشن بنائے اور فروخت میں بدلے' } },
  expenses: { label: { en: 'Expenses', ur: 'اخراجات' }, hint: { en: 'Log expenses', ur: 'خرچ درج کرے' } },
  cashup: { label: { en: 'Cash count', ur: 'کیش گنتی' }, hint: { en: 'Close the drawer at day end', ur: 'دن کے آخر میں کیش گنے' } },
  reports: { label: { en: 'Reports', ur: 'رپورٹس' }, hint: { en: 'See sales, profit and margins', ur: 'فروخت، منافع اور مارجن دیکھے' } },
};

export const ACTIVITY = [
  { when: '2026-08-16 14:22', level: 'info', category: 'sales', msg: { en: 'Sale INV-20260816-0007 completed — Rs 4,699 (cash)', ur: 'فروخت INV-20260816-0007 مکمل — 4,699 روپے (نقد)' }, by: 'bilal' },
  { when: '2026-08-16 13:48', level: 'warn', category: 'sales', msg: { en: 'Price override used on Samsung A15 (43,999 → 43,500)', ur: 'سام سنگ A15 کی قیمت بدلی گئی (43,999 ← 43,500)' }, by: 'sana' },
  { when: '2026-08-16 12:31', level: 'info', category: 'sales', msg: { en: 'Sale INV-20260816-0005 held', ur: 'فروخت INV-20260816-0005 روکی گئی' }, by: 'bilal' },
  { when: '2026-08-16 11:02', level: 'warn', category: 'staff', msg: { en: 'Permissions changed for tariq: removed cashup', ur: 'طارق کی اجازتیں بدلیں: کیش گنتی ہٹائی' }, by: 'ahmed' },
  { when: '2026-08-16 10:06', level: 'warn', category: 'sales', msg: { en: 'Sale INV-20260816-0002 voided', ur: 'فروخت INV-20260816-0002 منسوخ' }, by: 'ahmed' },
  { when: '2026-08-16 09:58', level: 'info', category: 'inventory', msg: { en: 'Item created: Power Bank 10000', ur: 'آئٹم شامل: پاور بینک 10000' }, by: 'sana' },
  { when: '2026-08-16 09:30', level: 'info', category: 'auth', msg: { en: 'Login', ur: 'لاگ ان' }, by: 'bilal' },
  { when: '2026-08-16 09:12', level: 'error', category: 'auth', msg: { en: 'Login failed (wrong password) — user: tariq', ur: 'لاگ ان ناکام (غلط پاس ورڈ) — صارف: طارق' }, by: '—' },
  { when: '2026-08-15 20:04', level: 'warn', category: 'cashup', msg: { en: 'Cash count closed with Rs 500 missing', ur: 'کیش گنتی بند: 500 روپے کم' }, by: 'bilal' },
  { when: '2026-08-15 19:50', level: 'info', category: 'settings', msg: { en: 'Backup created (2.4 MB)', ur: 'بیک اپ بنایا گیا (2.4 MB)' }, by: 'ahmed' },
];

// type mirrors the real config.business_type -- it drives which units the
// inventory form offers (see SetupScreen UNITS). The demo shop is a mobile
// shop that also carries menswear, so it also sells fabric by the meter and
// a little grocery by the kg -- those items use the form's "Other..." unit,
// exactly as a real mobile_shop install would.
export const BUSINESS = { name: 'Raza Mobile & Fashion', tagline: { en: 'Packages Mall · Shop G-14', ur: 'پیکجز مال · دکان G-14' }, phone: '042-3111-2222', ntn: '1234567-8', color: '#c2410c', type: 'mobile_shop' as const };
