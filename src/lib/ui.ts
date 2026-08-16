// Site chrome strings (not the tour content).
import type { L } from './i18n';
export const UI = {
  brand: { en: 'Yarstack Ledger', ur: 'یار اسٹیک لیجر' } as L,
  guide: { en: 'Guided tour', ur: 'رہنما دورہ' } as L,
  switchLang: { en: 'اردو میں دیکھیں', ur: 'View in English' } as L,
  chooseRole: { en: 'Choose your role to start', ur: 'شروع کرنے کے لیے اپنا کردار چنیں' } as L,
  startTour: { en: 'Start tour', ur: 'دورہ شروع کریں' } as L,
  minutes: { en: 'min', ur: 'منٹ' } as L,
  steps: { en: 'steps', ur: 'مراحل' } as L,
  next: { en: 'Next', ur: 'اگلا' } as L,
  back: { en: 'Back', ur: 'پیچھے' } as L,
  finish: { en: 'Finish', ur: 'ختم' } as L,
  begin: { en: 'Begin', ur: 'شروع کریں' } as L,
  exit: { en: 'Exit tour', ur: 'دورہ چھوڑیں' } as L,
  tryIt: { en: 'Try it', ur: 'خود آزمائیں' } as L,
  tryDone: { en: 'Nice — you did it.', ur: 'شاباش — ہو گیا۔' } as L,
  chapters: { en: 'Chapters', ur: 'ابواب' } as L,
  stepOf: { en: 'Step {a} of {b}', ur: 'مرحلہ {a} از {b}' } as L,
  keys: { en: 'Use ← → keys to move, Esc to exit', ur: '← → سے آگے پیچھے، Esc سے باہر' } as L,
  otherRoles: { en: 'Explore another role', ur: 'دوسرا کردار دیکھیں' } as L,
  backHome: { en: 'Back to start', ur: 'شروع پر واپس' } as L,
  restart: { en: 'Restart this tour', ur: 'یہ دورہ دوبارہ' } as L,
  live: { en: 'This is a working demo — click anything.', ur: 'یہ چلتا ہوا ڈیمو ہے — کچھ بھی کلک کریں۔' } as L,
  jumpTo: { en: 'Jump to step', ur: 'مرحلے پر جائیں' } as L,
};
export const fmt = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
