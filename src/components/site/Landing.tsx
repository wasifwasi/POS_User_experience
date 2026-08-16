'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import type { Lang, L } from '@/lib/i18n';
import { other } from '@/lib/i18n';
import { UI } from '@/lib/ui';
import { TOURS, ROLE_IDS } from '@/content';
import { ROLE_META } from '@/content/roles';
import { OWNER_USER } from '@/lib/types';
import { SimContext } from '@/components/sim/SimContext';
import { ScreenRouter } from '@/components/sim/ScreenRouter';
import { TourFrame } from '@/components/tour/TourFrame';
import { Ic } from '@/components/sim/icons';

const C = {
  heroH1: { en: 'Your whole shop on one screen. Even when the internet is down.', ur: 'آپ کی پوری دکان ایک اسکرین پر۔ انٹرنیٹ بند ہو تب بھی۔' },
  heroLede: { en: 'Yarstack Ledger is a point-of-sale for Pakistani shops — mall outlets, brand stores, mobile and clothing shops. Sales, stock, udhaar, cash count, staff and reports, in English and Urdu. This page lets you try every screen before you buy.', ur: 'یار اسٹیک لیجر پاکستانی دکانوں کے لیے پوائنٹ آف سیل ہے — مال کی دکانیں، برانڈ اسٹورز، موبائل اور کپڑوں کی دکانیں۔ فروخت، اسٹاک، ادھار، کیش گنتی، عملہ اور رپورٹس، انگریزی اور اردو میں۔ اس صفحے پر خریدنے سے پہلے ہر اسکرین خود آزمائیں۔' },
  ctaRoles: { en: 'Pick a role and take the tour', ur: 'کردار چنیں اور دورہ کریں' },
  ctaAbout: { en: 'What is it?', ur: 'یہ ہے کیا؟' },
  fact1: { en: 'to install', ur: 'انسٹال میں' },
  fact2: { en: 'to teach a cashier', ur: 'کیشیئر سکھانے میں' },
  fact3: { en: 'internet needed to sell', ur: 'بیچنے کے لیے انٹرنیٹ' },
  aboutH: { en: 'What Yarstack Ledger is', ur: 'یار اسٹیک لیجر کیا ہے' },
  about1: { en: 'A desktop app that runs on the PC at your counter. It replaces the notebook, the calculator and the loose receipts with one register that remembers everything — every sale, every item, every customer\'s udhaar, every rupee of expense.', ur: 'ایک ڈیسک ٹاپ ایپ جو آپ کے کاؤنٹر کے کمپیوٹر پر چلتی ہے۔ کاپی، کیلکولیٹر اور بکھری رسیدوں کی جگہ ایک رجسٹر جو سب یاد رکھتا ہے — ہر فروخت، ہر آئٹم، ہر گاہک کا ادھار، خرچ کا ہر روپیہ۔' },
  about2: { en: 'It is built offline-first: the data lives on your PC, so a dropped connection never stops a sale. Internet is only used for optional things — activation, updates, syncing branches to a head-office dashboard.', ur: 'یہ آف لائن فرسٹ بنی ہے: ڈیٹا آپ کے کمپیوٹر پر رہتا ہے، اس لیے کنکشن ٹوٹنے سے فروخت کبھی نہیں رکتی۔ انٹرنیٹ صرف اختیاری کاموں کے لیے — ایکٹیویشن، اپڈیٹس، برانچوں کو ہیڈ آفس ڈیش بورڈ سے سِنک کرنا۔' },
  madeFor: { en: 'Made for', ur: 'کن کے لیے' },
  types: [
    { en: 'Mall & brand outlets', ur: 'مال اور برانڈ آؤٹ لیٹس' }, { en: 'Mobile shops (IMEI)', ur: 'موبائل شاپ (IMEI)' }, { en: 'Clothing (sizes/colours)', ur: 'کپڑے (سائز/رنگ)' },
    { en: 'Grocery & general stores (kg / g / litre)', ur: 'گروسری اور جنرل اسٹور (کلو / گرام / لیٹر)' }, { en: 'Fabric (per meter)', ur: 'کپڑا (فی میٹر)' }, { en: 'Restaurants', ur: 'ریسٹورنٹ' }, { en: 'Wholesale & distribution', ur: 'ہول سیل اور ڈسٹری بیوشن' }, { en: 'Multi-branch chains', ur: 'کئی برانچوں والے' },
  ] as L[],
  quote: { en: '"No till, no float, no variance. It says: your drawer should have about Rs 31,550 in it."', ur: '"کوئی مشکل اصطلاح نہیں۔ یہ بس کہتی ہے: آپ کی دراز میں تقریباً 31,550 روپے ہونے چاہئیں۔"' },
  quoteSub: { en: 'Every screen speaks like a shopkeeper, not an accountant.', ur: 'ہر اسکرین دکاندار کی زبان بولتی ہے، اکاؤنٹنٹ کی نہیں۔' },
  simpleH: { en: 'How simple is a sale?', ur: 'فروخت کتنی آسان ہے؟' },
  simpleL: { en: 'Three keys. Ten seconds. A cashier learns it in an afternoon.', ur: 'تین کیز۔ دس سیکنڈ۔ کیشیئر ایک دوپہر میں سیکھ لیتا ہے۔' },
  s1: { en: 'Scan or tap', ur: 'اسکین یا ٹیپ' }, s1p: { en: 'Barcode, IMEI, or a few letters of the name. Phones ask for the IMEI, clothes ask for the size.', ur: 'بارکوڈ، IMEI، یا نام کے چند حروف۔ موبائل پر IMEI، کپڑوں پر سائز پوچھا جاتا ہے۔' },
  s2: { en: 'Charge', ur: 'چارج کریں' }, s2p: { en: 'Type the cash received — change is shown instantly. Split cash + card, or put the rest on udhaar.', ur: 'ملی ہوئی رقم لکھیں — بقایا فوراً۔ نقد + کارڈ بانٹیں، یا باقی ادھار میں۔' },
  s3: { en: 'Print', ur: 'پرنٹ' }, s3p: { en: 'Receipt on 80mm, 58mm or A4, with your logo and terms. Stock is already deducted.', ur: '80mm، 58mm یا A4 پر رسید، آپ کے لوگو اور شرائط کے ساتھ۔ اسٹاک پہلے ہی کٹ چکا۔' },
  featH: { en: 'Everything it does', ur: 'یہ سب کچھ کرتی ہے' },
  featL: { en: 'The full list — and who in your shop uses each part.', ur: 'پوری فہرست — اور آپ کی دکان میں کون کون سا حصہ استعمال کرتا ہے۔' },
  owner: { en: 'Owner', ur: 'مالک' }, staff: { en: 'Staff', ur: 'عملہ' },
  rolesH: { en: 'Choose your role to start the tour', ur: 'دورہ شروع کرنے کے لیے اپنا کردار چنیں' },
  rolesL: { en: 'Each tour is a working copy of the app with a guide beside it. Click anything. Nothing can break.', ur: 'ہر دورہ ایپ کی چلتی ہوئی نقل ہے جس کے ساتھ رہنما ہے۔ کچھ بھی کلک کریں۔ کچھ نہیں بگڑتا۔' },
  outH: { en: 'Why shops keep using it', ur: 'دکانیں اسے کیوں استعمال کرتی رہتی ہیں' },
  outs: [
    { big: '27%', h: { en: 'You know your real profit', ur: 'اصل منافع معلوم ہوتا ہے' }, p: { en: 'Because cost price is on every item, the report shows margin per item, not just sales.', ur: 'ہر آئٹم پر لاگت ہے، اس لیے رپورٹ صرف فروخت نہیں، ہر آئٹم کا مارجن دکھاتی ہے۔' } },
    { big: 'Rs 0', h: { en: 'Udhaar stops leaking', ur: 'ادھار ضائع نہیں ہوتا' }, p: { en: 'Every customer has a khata with a limit. The register enforces it; payments are recorded in seconds.', ur: 'ہر گاہک کا کھاتہ اور حد۔ رجسٹر اس پر عمل کرتا ہے؛ وصولی سیکنڈوں میں درج۔' } },
    { big: '2 left', h: { en: 'No more surprise stock-outs', ur: 'اچانک اسٹاک ختم نہیں ہوتا' }, p: { en: 'Set a reorder level once; the dashboard warns you — down to the exact size or colour.', ur: 'ری آرڈر لیول ایک بار رکھیں؛ ڈیش بورڈ وارننگ دیتا ہے — سائز اور رنگ تک۔' } },
    { big: '11', h: { en: 'Staff do only what you allow', ur: 'عملہ صرف وہ کرے جو آپ چاہیں' }, p: { en: 'Eleven permissions per person and a log of every action with their name.', ur: 'ہر شخص کے لیے گیارہ اجازتیں اور ہر عمل کا لاگ اُس کے نام کے ساتھ۔' } },
  ],
  bandH: { en: 'Ready to see it with your own products?', ur: 'اپنے مال کے ساتھ دیکھنا چاہتے ہیں؟' },
  bandP: { en: 'We install it on a call, load your items, and train your cashier — usually in one afternoon.', ur: 'ہم کال پر انسٹال کرتے ہیں، آپ کے آئٹم ڈالتے ہیں، اور کیشیئر کو سکھاتے ہیں — عموماً ایک دوپہر میں۔' },
  bandBtn: { en: 'Start with the Owner tour', ur: 'مالک کے دورے سے شروع کریں' },
  footer: { en: 'Yarstack Ledger · by Yarstack Solutions · yarstack.com', ur: 'یار اسٹیک لیجر · یار اسٹیک سلوشنز · yarstack.com' },
  footer2: { en: 'This is an interactive demo with sample data. Screens match the real product.', ur: 'یہ نمونہ ڈیٹا کے ساتھ انٹرایکٹو ڈیمو ہے۔ اسکرینیں اصل پروڈکٹ جیسی ہیں۔' },
};

const FEATURES: { name: L; what: L; who: ('o' | 's')[] }[] = [
  { name: { en: 'Sales register', ur: 'سیلز رجسٹر' }, what: { en: 'Scan/tap/type, fractional quantities, per-line discounts, split payments, udhaar, hold, F-key shortcuts, receipt printing.', ur: 'اسکین/ٹیپ/لکھیں، اعشاریہ تعداد، فی لائن رعایت، ملی جلی ادائیگی، ادھار، روکنا، F کیز، رسید پرنٹ۔' }, who: ['o', 's'] },
  { name: { en: 'Inventory', ur: 'انوینٹری' }, what: { en: 'Items with photos, auto barcodes, cost & sale price, reorder alerts, categories with own tax, variants (size/colour), serial/IMEI tracking.', ur: 'تصویر والے آئٹم، خودکار بارکوڈ، لاگت اور فروخت قیمت، ری آرڈر الرٹ، اپنے ٹیکس والی کیٹیگریز، ورائٹی (سائز/رنگ)، سیریل/IMEI ٹریکنگ۔' }, who: ['o', 's'] },
  { name: { en: 'Customers & udhaar', ur: 'گاہک اور ادھار' }, what: { en: 'Credit limits, live balances, ledger of every credit sale and payment, purchase history, balance adjustments with reasons.', ur: 'ادھار کی حد، تازہ بیلنس، ہر ادھار فروخت اور وصولی کا کھاتہ، خریداری کی تاریخ، وجہ کے ساتھ ایڈجسٹمنٹ۔' }, who: ['o', 's'] },
  { name: { en: 'Sales history & returns', ur: 'فروخت کی تاریخ اور واپسی' }, what: { en: 'Find any invoice, reprint, resume held bills, partial returns line by line, void with restock — all logged.', ur: 'کوئی بھی انوائس ڈھونڈیں، دوبارہ پرنٹ، روکے بل کھولیں، لائن بہ لائن واپسی، اسٹاک واپسی کے ساتھ منسوخی — سب لاگ میں۔' }, who: ['o', 's'] },
  { name: { en: 'Quotations', ur: 'کوٹیشنز' }, what: { en: 'Draft → sent → PDF for WhatsApp → one-click convert to sale at quoted prices.', ur: 'ڈرافٹ ← بھیجی ← واٹس ایپ کے لیے PDF ← ایک کلک میں وہی قیمتوں پر فروخت۔' }, who: ['o', 's'] },
  { name: { en: 'Expenses', ur: 'اخراجات' }, what: { en: 'Category, amount, method, note, receipt photo. Cash expenses flow into the day-end count and the profit report.', ur: 'کیٹیگری، رقم، طریقہ، نوٹ، رسید کی تصویر۔ نقد خرچ کیش گنتی اور منافع رپورٹ میں خود شامل۔' }, who: ['o', 's'] },
  { name: { en: 'Cash count', ur: 'کیش گنتی' }, what: { en: 'Started-with → should-have → counted → matched / extra / missing. Plain language; discrepancies flagged.', ur: 'شروع میں ← ہونا چاہیے ← گنا ← برابر / زیادہ / کم۔ آسان زبان؛ فرق نشان زد۔' }, who: ['o', 's'] },
  { name: { en: 'Reports', ur: 'رپورٹس' }, what: { en: 'Any date range: sales, revenue, expenses, net, trend chart, COGS & gross margin per item, by payment method, top items, CSV export.', ur: 'کوئی بھی مدت: فروخت، آمدنی، خرچ، خالص، رجحان چارٹ، لاگت اور فی آئٹم مارجن، ادائیگی کے طریقے، بہترین آئٹم، CSV ایکسپورٹ۔' }, who: ['o', 's'] },
  { name: { en: 'Staff & permissions', ur: 'عملہ اور اجازتیں' }, what: { en: 'Own login per person; 11 switches (register, discount, price override, tax override, udhaar, inventory, customers, quotations, expenses, cash count, reports); disable in one click.', ur: 'ہر شخص کا اپنا لاگ ان؛ 11 سوئچ (رجسٹر، رعایت، قیمت، ٹیکس، ادھار، انوینٹری، گاہک، کوٹیشن، خرچ، کیش گنتی، رپورٹس)؛ ایک کلک میں بند۔' }, who: ['o'] },
  { name: { en: 'Activity log', ur: 'سرگرمی لاگ' }, what: { en: 'Every login, sale, void, override, permission change and backup with time and name. Filter by level, category, text.', ur: 'ہر لاگ ان، فروخت، منسوخی، تبدیلی، اجازت اور بیک اپ وقت اور نام کے ساتھ۔ درجے، کیٹیگری، متن سے چھانٹیں۔' }, who: ['o'] },
  { name: { en: 'Receipts & branding', ur: 'رسیدیں اور برانڈنگ' }, what: { en: '80mm / 58mm / A4, logo, colour, invoice title, NTN/STRN, footer & policy text, QR verification, white-label toggle.', ur: '80mm / 58mm / A4، لوگو، رنگ، انوائس عنوان، NTN/STRN، نیچے کا متن اور پالیسی، QR تصدیق، وائٹ لیبل۔' }, who: ['o'] },
  { name: { en: 'Backups, export, updates', ur: 'بیک اپ، ایکسپورٹ، اپڈیٹس' }, what: { en: 'Automatic + manual backups (30 days), restore on any PC, 10 CSV exports, one-click verified updates, movable data folder.', ur: 'خودکار + دستی بیک اپ (30 دن)، کسی بھی کمپیوٹر پر بحالی، 10 CSV ایکسپورٹ، ایک کلک تصدیق شدہ اپڈیٹ، منتقل ہونے والا ڈیٹا فولڈر۔' }, who: ['o'] },
  { name: { en: 'Multi-location', ur: 'ملٹی لوکیشن' }, what: { en: 'Each branch works offline and syncs to a combined head-office dashboard when online.', ur: 'ہر برانچ آف لائن چلتی ہے اور آن لائن ہوتے ہی ہیڈ آفس ڈیش بورڈ سے سِنک۔' }, who: ['o'] },
  { name: { en: 'Units per business', ur: 'ہر کاروبار کے یونٹ' }, what: { en: 'Your business type sets how items are sold: meters and yards for cloth, kg / g / litre for grocery, cartons and dozens for wholesale, plates for restaurants — plus any unit you type.', ur: 'کاروبار کی قسم طے کرتی ہے کہ چیزیں کیسے بکیں: کپڑے کے لیے میٹر اور گز، گروسری کے لیے کلو / گرام / لیٹر، ہول سیل کے لیے کارٹن اور درجن، ریسٹورنٹ کے لیے پلیٹ — اور جو یونٹ آپ لکھیں۔' }, who: ['o', 's'] },
  { name: { en: 'Phone & tablet', ur: 'فون اور ٹیبلٹ' }, what: { en: 'The same app fits a phone or tablet: slide-in menu, Items / Cart tabs on the register, finger-sized buttons, Charge pinned to the bottom.', ur: 'وہی ایپ فون یا ٹیبلٹ پر فٹ: سلائیڈ مینو، رجسٹر پر اشیاء / کارٹ ٹیب، انگلی کے سائز کے بٹن، "وصول کریں" نیچے جما ہوا۔' }, who: ['o', 's'] },
  { name: { en: 'Subscription without lockouts', ur: 'سبسکرپشن، لاک کے بغیر' }, what: { en: 'Keys run 1, 6 or 12 months. A week\'s countdown before expiry, a week of grace after it (selling never stops), renew by pasting a new key inside the app.', ur: 'کی 1، 6 یا 12 ماہ۔ ختم ہونے سے ایک ہفتہ پہلے گنتی، بعد میں ایک ہفتہ مہلت (فروخت کبھی نہیں رکتی)، ایپ کے اندر نئی کی لگا کر تجدید۔' }, who: ['o'] },
  { name: { en: 'Security', ur: 'سیکیورٹی' }, what: { en: 'Wrong password 8 times pauses the account for 15 minutes; every action carries the staff name; licence bound to your PC and verified offline.', ur: '8 بار غلط پاس ورڈ پر اکاؤنٹ 15 منٹ رُکتا ہے؛ ہر عمل عملے کے نام کے ساتھ؛ لائسنس آپ کے کمپیوٹر سے جڑا اور آف لائن تصدیق شدہ۔' }, who: ['o'] },
  { name: { en: 'Urdu + English', ur: 'اردو + انگریزی' }, what: { en: 'Full right-to-left Urdu interface, switchable per PC.', ur: 'مکمل دائیں سے بائیں اردو انٹرفیس، ہر کمپیوٹر پر الگ۔' }, who: ['o', 's'] },
];

export function Landing({ lang }: { lang: Lang }) {
  const t = (l: L) => l[lang];
  const reduce = useReducedMotion();
  const fade = (d = 0) => ({ initial: { opacity: 0, y: reduce ? 0 : 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6, delay: d, ease: [0.16, 1, 0.3, 1] as const } });
  const arrow = <Ic.arrow width={18} height={18} style={{ transform: lang === 'ur' ? 'scaleX(-1)' : undefined }} />;

  return (
    <>
      <header className="site-header">
        <Link href={`/${lang}`} className="brand"><span className="brand-mark">Y</span><span>{t(UI.brand)}</span><span style={{ color: 'var(--muted)', fontWeight: 500 }} className="hide-sm">· {t(UI.guide)}</span></Link>
        <nav>
          <a href="#about" className="hide-sm">{t(C.ctaAbout)}</a>
          <a href="#features" className="hide-sm">{t(C.featH)}</a>
          <a href="#roles" className="btn btn-primary" style={{ minHeight: 38, padding: '.4rem .95rem', color: '#fff' }}>{t(UI.chooseRole)}</a>
          <Link href={`/${other(lang)}`} lang={other(lang)} style={{ border: '1px solid var(--line)' }}>{t(UI.switchLang)}</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
            <h1 className="hero-title">{t(C.heroH1)}</h1>
            <p className="lede">{t(C.heroLede)}</p>
            <div className="cta">
              <a href="#roles" className="btn btn-light" style={{ padding: '.85rem 1.4rem', fontSize: '1.05rem' }}>{t(C.ctaRoles)} {arrow}</a>
              <a href="#about" className="btn" style={{ color: '#fff', border: '1px solid oklch(1 0 0 / .35)' }}>{t(C.ctaAbout)}</a>
            </div>
            <div className="facts">
              <div><b>10 {t(UI.minutes)}</b>{t(C.fact1)}</div>
              <div><b>1 {lang === 'ur' ? 'دوپہر' : 'afternoon'}</b>{t(C.fact2)}</div>
              <div><b>0</b>{t(C.fact3)}</div>
            </div>
          </motion.div>
          <motion.div className="hero-frame" aria-hidden initial={{ opacity: 0, y: reduce ? 0 : 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}>
            <SimContext.Provider value={{ lang, user: OWNER_USER, screen: 'dashboard', sceneKey: 'hero', scene: {}, modules: { quotations: true, item_variants: true, serial_tracking: true, multi_location: true } }}>
              <TourFrame lang={lang} stepKey="hero"><ScreenRouter screen="dashboard" /></TourFrame>
            </SimContext.Provider>
          </motion.div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="section-inner about">
          <motion.div {...fade()}>
            <h2>{t(C.aboutH)}</h2>
            <p className="lede prose">{t(C.about1)}</p>
            <p className="lede prose" style={{ marginTop: 14 }}>{t(C.about2)}</p>
            <h3 style={{ marginTop: 28, fontSize: '1rem', color: 'var(--muted)', fontWeight: 600 }}>{t(C.madeFor)}</h3>
            <div className="shop-types">{C.types.map((x, i) => <span key={i}><Ic.store width={16} height={16} />{t(x)}</span>)}</div>
          </motion.div>
          <motion.div {...fade(0.1)}>
            <div className="about-quote">{t(C.quote)}<small>{t(C.quoteSub)}</small></div>
            <div style={{ marginTop: 22, display: 'grid', gap: 12 }}>
              {[
                { i: <Ic.wifiOff />, l: { en: 'Offline-first — data on your PC, sales never stop', ur: 'آف لائن فرسٹ — ڈیٹا آپ کے کمپیوٹر پر، فروخت کبھی نہیں رکتی' } },
                { i: <Ic.shield />, l: { en: 'Licence bound to your PC, verified offline; automatic backups', ur: 'لائسنس آپ کے کمپیوٹر سے جڑا، آف لائن تصدیق؛ خودکار بیک اپ' } },
                { i: <Ic.language />, l: { en: 'Urdu and English, right-to-left done properly', ur: 'اردو اور انگریزی، دائیں سے بائیں صحیح طرح' } },
                { i: <Ic.users />, l: { en: 'Per-person permissions and a full activity log', ur: 'ہر شخص کی الگ اجازتیں اور مکمل سرگرمی لاگ' } },
              ].map((r, i) => <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', color: 'var(--ink-2)' }}><span style={{ color: 'var(--primary)', flex: '0 0 auto', marginTop: 4 }}>{r.i}</span><span>{t(r.l)}</span></div>)}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--surface)', paddingTop: 0 }}>
        <div className="section-inner" style={{ paddingTop: 'clamp(48px, 7vw, 100px)' }}>
          <motion.div {...fade()}>
            <h2>{t(C.simpleH)}</h2>
            <p className="lede">{t(C.simpleL)}</p>
          </motion.div>
          <motion.div className="steps3" {...fade(0.1)}>
            <div><div className="num">1</div><h3>{t(C.s1)}</h3><p>{t(C.s1p)}</p><div className="key"><span className="kbd">Enter</span></div></div>
            <div><div className="num">2</div><h3>{t(C.s2)}</h3><p>{t(C.s2p)}</p><div className="key"><span className="kbd">F4</span></div></div>
            <div><div className="num">3</div><h3>{t(C.s3)}</h3><p>{t(C.s3p)}</p><div className="key"><span className="kbd">Enter</span></div></div>
          </motion.div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="section-inner">
          <motion.div {...fade()}>
            <h2>{t(C.featH)}</h2>
            <p className="lede">{t(C.featL)}</p>
          </motion.div>
          <div className="ledger">
            {FEATURES.map((f, i) => (
              <motion.div className="ledger-row" key={i} {...fade(Math.min(i * 0.03, 0.2))}>
                <b>{t(f.name)}</b>
                <p>{t(f.what)}</p>
                <div className="who">{f.who.map((w) => <span key={w} className={w}>{w === 'o' ? t(C.owner) : t(C.staff)}</span>)}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="roles" style={{ background: 'var(--surface)' }}>
        <div className="section-inner">
          <motion.div {...fade()}>
            <h2>{t(C.rolesH)}</h2>
            <p className="lede">{t(C.rolesL)}</p>
          </motion.div>
          <div className="roles">
            {ROLE_IDS.map((id, i) => {
              const m = ROLE_META[id]; const tour = TOURS[id]; const steps = tour.chapters.reduce((a, c) => a + c.steps.length, 0);
              return (
                <motion.div key={id} {...fade(0.05 * i)}>
                  <Link href={`/${lang}/tour/${id}`} className={`role-card ${id === 'owner' ? 'big' : ''}`} style={{ ['--rc' as string]: m.color, ['--rs' as string]: m.soft }}>
                    <span className="swatch">{id === 'owner' ? <Ic.store width={22} height={22} /> : id === 'staff' ? <Ic.pos width={22} height={22} /> : <Ic.key width={22} height={22} />}</span>
                    <h3>{t(m.name)}</h3>
                    <p>{t(m.short)}</p>
                    <div className="meta"><span>{steps} {t(UI.steps)}</span><span>~{m.minutes} {t(UI.minutes)}</span></div>
                    <span className="go">{t(UI.startTour)} {arrow}</span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner">
          <motion.div {...fade()}><h2>{t(C.outH)}</h2></motion.div>
          <div className="outcomes">
            {C.outs.map((o, i) => <motion.div key={i} {...fade(0.05 * i)}><div className="big">{o.big}</div><h3>{t(o.h)}</h3><p>{t(o.p)}</p></motion.div>)}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="section-inner">
          <div><h2>{t(C.bandH)}</h2><p>{t(C.bandP)}</p></div>
          <Link href={`/${lang}/tour/owner`} className="btn btn-primary" style={{ padding: '.9rem 1.5rem', fontSize: '1.05rem' }}>{t(C.bandBtn)} {arrow}</Link>
        </div>
      </section>

      <footer className="site-footer">
        <span>{t(C.footer)}</span>
        <span>{t(C.footer2)}</span>
      </footer>
    </>
  );
}
