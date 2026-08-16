import type { L } from '@/lib/i18n';
import type { RoleId } from '@/lib/types';

export const ROLE_META: Record<RoleId, { name: L; short: L; kicker: L; color: string; soft: string; ink: string; minutes: number }> = {
  owner: {
    name: { en: 'Owner / Business Admin', ur: 'مالک / بزنس ایڈمن' },
    short: { en: 'Full control: sales, stock, staff, reports, settings', ur: 'مکمل کنٹرول: فروخت، اسٹاک، عملہ، رپورٹس، ترتیبات' },
    kicker: { en: 'For the shop owner', ur: 'دکان کے مالک کے لیے' },
    color: 'oklch(0.55 0.17 45)', soft: 'oklch(0.95 0.03 55)', ink: 'oklch(0.32 0.10 45)', minutes: 15,
  },
  staff: {
    name: { en: 'Cashier / Staff', ur: 'کیشیئر / عملہ' },
    short: { en: 'The register, receipts, udhaar and cash count — only what you allow', ur: 'رجسٹر، رسیدیں، ادھار اور کیش گنتی — صرف وہ جو آپ اجازت دیں' },
    kicker: { en: 'For the counter', ur: 'کاؤنٹر کے لیے' },
    color: 'oklch(0.45 0.09 195)', soft: 'oklch(0.94 0.03 195)', ink: 'oklch(0.32 0.07 195)', minutes: 8,
  },
  setup: {
    name: { en: 'Installation & Setup', ur: 'انسٹالیشن اور سیٹ اپ' },
    short: { en: 'From download to first login — licence, business profile, admin account', ur: 'ڈاؤن لوڈ سے پہلے لاگ ان تک — لائسنس، کاروباری پروفائل، ایڈمن اکاؤنٹ' },
    kicker: { en: 'One-time, ~10 minutes', ur: 'صرف ایک بار، تقریباً 10 منٹ' },
    color: 'oklch(0.62 0.13 80)', soft: 'oklch(0.95 0.05 85)', ink: 'oklch(0.40 0.09 75)', minutes: 5,
  },
};
