'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';

type BizType = 'retail' | 'grocery' | 'clothing' | 'mobile_shop' | 'restaurant' | 'wholesale';
type ModKey = 'item_variants' | 'serial_tracking' | 'quotations' | 'multi_location' | 'gift_cards' | 'restaurant_tables';
type Mods = Record<ModKey, boolean>;

// Mirrors the real backend's NICHE_LABELS / NICHE_PRESETS / NICHE_UNITS
// (backend/src/config/configStore.js). Keep in step: the guide's principle
// is "faithful to the real app", and this is the one screen where a
// prospect sees what their business type will unlock.
const TYPES: { v: BizType; en: string; ur: string }[] = [
  { v: 'retail', en: 'Retail shop', ur: 'ریٹیل دکان' },
  { v: 'grocery', en: 'Grocery / general store', ur: 'گروسری / جنرل اسٹور' },
  { v: 'clothing', en: 'Clothing store', ur: 'کپڑوں کی دکان' },
  { v: 'mobile_shop', en: 'Mobile shop', ur: 'موبائل شاپ' },
  { v: 'restaurant', en: 'Restaurant', ur: 'ریسٹورنٹ' },
  { v: 'wholesale', en: 'Wholesaler / distributor', ur: 'ہول سیلر / ڈسٹری بیوٹر' },
];
const NONE: Mods = { item_variants: false, serial_tracking: false, quotations: false, multi_location: false, gift_cards: false, restaurant_tables: false };
const PRESETS: Record<BizType, Partial<Mods>> = {
  retail: { quotations: true },
  grocery: {},
  clothing: { item_variants: true, quotations: true },
  mobile_shop: { item_variants: true, serial_tracking: true, quotations: true },
  restaurant: { quotations: true },
  wholesale: { item_variants: true, quotations: true },
};
// First entry = the default a new item gets; the rest are offered.
export const UNITS: Record<BizType, string[]> = {
  retail: ['pcs', 'box', 'pack', 'dozen', 'set', 'pair'],
  grocery: ['kg', 'g', 'ltr', 'ml', 'pcs', 'dozen', 'pack', 'bag'],
  clothing: ['meter', 'yard', 'pcs', 'pair', 'set', 'roll'],
  mobile_shop: ['pcs', 'set', 'box'],
  restaurant: ['plate', 'pcs', 'cup', 'glass', 'kg', 'ltr', 'serving'],
  wholesale: ['carton', 'box', 'dozen', 'bag', 'kg', 'ltr', 'pcs', 'roll'],
};
export type { BizType };
const MODULES: { key: ModKey; en: string; ur: string; hintEn: string; hintUr: string; soon?: boolean }[] = [
  { key: 'item_variants', en: 'Item variants (size/color/storage)', ur: 'آئٹم ورائٹی (سائز/رنگ/اسٹوریج)', hintEn: 'One product, many sizes or colors, each with its own stock', hintUr: 'ایک چیز، کئی سائز یا رنگ، ہر ایک کا الگ اسٹاک' },
  { key: 'serial_tracking', en: 'Serial/IMEI tracking', ur: 'سیریل/IMEI ٹریکنگ', hintEn: 'Every phone or device sold is tied to its IMEI', hintUr: 'ہر بکنے والا فون یا ڈیوائس اپنے IMEI سے جڑا رہتا ہے' },
  { key: 'quotations', en: 'Quotations & invoicing', ur: 'کوٹیشنز اور انوائسنگ', hintEn: 'Send a quote first, convert to a sale later', hintUr: 'پہلے کوٹیشن دیں، بعد میں فروخت میں بدلیں' },
  { key: 'multi_location', en: 'Multi-location (combined reporting across branches)', ur: 'کئی برانچیں (سب کی مشترکہ رپورٹنگ)', hintEn: 'Each branch works offline; HQ sees a combined dashboard', hintUr: 'ہر برانچ آف لائن چلتی ہے؛ ہیڈ آفس مشترکہ ڈیش بورڈ دیکھتا ہے' },
  { key: 'gift_cards', en: 'Gift cards', ur: 'گفٹ کارڈز', hintEn: 'Coming soon', hintUr: 'جلد آ رہا ہے', soon: true },
  { key: 'restaurant_tables', en: 'Restaurant tables', ur: 'ریسٹورنٹ ٹیبلز', hintEn: 'Coming soon', hintUr: 'جلد آ رہا ہے', soon: true },
];

const DEFAULT = {
  owner: 'Ahmed Raza', phone: '0300-1112223', email: 'ahmed@razamobile.pk', website: 'razamobile.pk',
  address: 'Shop G-14, Packages Mall, Walton Road, Lahore', social: 'Instagram @razamobile, Facebook /razamobile',
  business: 'Raza Mobile & Fashion', type: 'mobile_shop' as BizType, category: 'Mobile phones, accessories & menswear',
  currency: 'PKR', language: 'en', taxType: 'GST', taxRate: '0', taxInclusive: true,
  receiptFooter: 'Thank you for shopping with us!', adminUser: 'ahmed', adminPass: '',
};

export function SetupScreen() {
  const { lang, scene, sceneKey, onEvent } = useSim();
  const ur = lang === 'ur';
  const [f, setF] = useState(DEFAULT);
  const [mods, setMods] = useState<Mods>({ ...NONE, ...PRESETS.mobile_shop });
  const [msg, setMsg] = useState<null | { kind: 'success' | 'danger'; text: string }>(null);

  useEffect(() => {
    const s = scene as { type?: BizType };
    const type = s.type ?? 'mobile_shop';
    setF({ ...DEFAULT, type }); setMods({ ...NONE, ...PRESETS[type] }); setMsg(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const set = <K extends keyof typeof DEFAULT>(k: K, v: (typeof DEFAULT)[K]) => setF((x) => ({ ...x, [k]: v }));
  const chooseType = (type: BizType) => { setF((x) => ({ ...x, type })); setMods({ ...NONE, ...PRESETS[type] }); onEvent?.('setup.type'); };
  const hr = <hr style={{ margin: '18px 0', border: 0, borderTop: '1px solid var(--s-border)' }} />;

  function finish() {
    if (!f.owner.trim() || !f.phone.trim() || !f.business.trim() || !f.adminUser.trim()) return setMsg({ kind: 'danger', text: ur ? 'مالک کا نام، فون، کاروبار کا نام اور ایڈمن یوزر نیم درکار ہیں۔' : 'Owner name, phone, business name and admin username are required.' });
    if (f.adminPass.length < 8) return setMsg({ kind: 'danger', text: ur ? 'بزنس ایڈمن پاس ورڈ کم از کم 8 حروف کا ہو۔' : 'Business Admin password must be at least 8 characters.' });
    setMsg({ kind: 'success', text: ur ? 'کاروبار بن گیا۔ اپنے بزنس ایڈمن اکاؤنٹ سے سائن ان کریں۔' : 'Business created. Sign in with your Business Admin account.' }); onEvent?.('setup.finish');
  }

  return (
    <div className="s-center" style={{ alignItems: 'flex-start', overflow: 'auto' }}>
      <div className="s-auth-card wide" data-spot="setup.card" style={{ maxWidth: 720 }}>
        <h1>{ur ? 'اپنا کاروبار سیٹ اپ کریں' : 'Set up your business'}</h1>
        <p className="sub">{ur ? 'یہ اسکرین صرف ایک بار، ایکٹیویشن کے فوراً بعد، اسی مشین پر آتی ہے۔ کاروبار اور ماڈیولز طے کریں، پھر مالک کا لاگ ان بنائیں — بس۔' : "This screen only appears once, right after activation, on this machine. Configure the business and enabled modules, then create the owner's login -- you're done here."}</p>

        <section data-spot="setup.client">
          <label style={{ marginTop: 0 }}>{ur ? 'کلائنٹ کی تفصیل' : 'Client details'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>{ur ? '(ہمارے اپنے ریکارڈ کے لیے — اس انسٹال کے بارے میں کس سے رابطہ کریں)' : '(for our own records -- who to contact about this install)'}</span></label>
          <div className="s-form-2">
            <div><label>{ur ? 'مالک / رابطہ کا نام' : 'Owner / contact name'} *</label><input type="text" value={f.owner} onChange={(e) => set('owner', e.target.value)} /></div>
            <div><label>{ur ? 'فون نمبر' : 'Phone number'} *</label><input type="tel" className="latin" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></div>
            <div><label>{ur ? 'ای میل' : 'Email'}</label><input type="email" className="latin" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
            <div><label>{ur ? 'ویب سائٹ (اختیاری)' : 'Website (optional)'}</label><input type="text" className="latin" value={f.website} onChange={(e) => set('website', e.target.value)} placeholder="e.g. shopname.com" /></div>
          </div>
          <label>{ur ? 'دکان کا پتہ' : 'Shop address'}</label>
          <textarea rows={2} value={f.address} onChange={(e) => set('address', e.target.value)} />
          <label>{ur ? 'سوشل میڈیا (اختیاری)' : 'Social media (optional)'}</label>
          <input type="text" className="latin" value={f.social} onChange={(e) => set('social', e.target.value)} placeholder="e.g. Instagram @shopname, Facebook /shopname" />
        </section>
        {hr}

        <section data-spot="setup.business">
          <label style={{ marginTop: 0 }}>{ur ? 'کاروبار کا نام (ایپ میں عملے کو یہی نظر آئے گا)' : "Business name (shown to the client's staff in the app)"} *</label>
          <input type="text" value={f.business} onChange={(e) => set('business', e.target.value)} />
          <div className="s-form-2">
            <div data-spot="setup.type">
              <label>{ur ? 'کاروبار کی قسم' : 'Business type'}</label>
              <select value={f.type} onChange={(e) => chooseType(e.target.value as BizType)}>
                {TYPES.map((tp) => <option key={tp.v} value={tp.v}>{ur ? tp.ur : tp.en}</option>)}
              </select>
              <p className="s-help">{ur ? 'نیچے ماڈیولز کے مناسب ڈیفالٹ خود چن لیتا ہے۔' : 'Picks sensible module defaults below.'}</p>
              {/* Same line the real setup screen shows (frontend setup.js #units-preview). */}
              <p className="s-help" data-spot="setup.units" style={{ marginTop: 2 }}>
                {ur
                  ? `اشیاء اس سے بیچی جائیں گی: ${UNITS[f.type].join('، ')} (ڈیفالٹ: ${UNITS[f.type][0]})۔ ہر آئٹم پر کوئی اور یونٹ بھی لکھ سکتے ہیں۔`
                  : `Items will be sold by: ${UNITS[f.type].join(', ')} (default: ${UNITS[f.type][0]}). You can still type any other unit per item.`}
              </p>
            </div>
            <div>
              <label>{ur ? 'دکان کی کیٹیگری (آزاد تحریر)' : 'Shop category (free text)'}</label>
              <input type="text" value={f.category} onChange={(e) => set('category', e.target.value)} placeholder={ur ? 'مثلاً: مردانہ جوتے، کریانہ، الیکٹرانکس مرمت' : "e.g. Men's footwear, Grocery, Electronics repair"} />
            </div>
            <div><label>{ur ? 'کرنسی' : 'Currency'}</label><input type="text" className="latin" value={f.currency} onChange={(e) => set('currency', e.target.value)} /></div>
            <div>
              <label>{ur ? 'زبان' : 'Language'}</label>
              <select value={f.language} onChange={(e) => set('language', e.target.value)}>
                <option value="en">English</option>
                <option value="ur">اردو (Urdu)</option>
              </select>
            </div>
          </div>
        </section>
        {hr}

        <section data-spot="setup.tax">
          <div className="s-form-2">
            <div><label style={{ marginTop: 0 }}>{ur ? 'ٹیکس کی قسم' : 'Tax type'}</label><input type="text" className="latin" value={f.taxType} onChange={(e) => set('taxType', e.target.value)} /></div>
            <div><label style={{ marginTop: 0 }}>{ur ? 'ٹیکس کی شرح (%)' : 'Tax rate (%)'}</label><input type="number" step="0.01" className="num" value={f.taxRate} onChange={(e) => set('taxRate', e.target.value)} /></div>
          </div>
          <label className="s-check" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={f.taxInclusive} onChange={(e) => set('taxInclusive', e.target.checked)} />
            <span>{ur ? 'قیمتوں میں ٹیکس پہلے سے شامل ہے' : 'Prices already include tax'}<small>{ur ? 'ٹک ہو تو 1,000 روپے کی چیز کل 1,000 ہی بنتی ہے۔ ٹک نہ ہو تو چیک آؤٹ پر ٹیکس اوپر جڑتا ہے۔' : 'Checked: a Rs 1,000 item rings up as Rs 1,000 total. Unchecked: tax gets added on top at checkout.'}</small></span>
          </label>
        </section>
        {hr}

        <section data-spot="setup.modules">
          <label style={{ marginTop: 0 }}>{ur ? 'اس کلائنٹ کے لیے فعال ماڈیولز' : 'Enabled modules for this client'}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
            {MODULES.map((m) => (
              <label key={m.key} className="s-check" style={{ opacity: m.soon ? .55 : 1, cursor: m.soon ? 'not-allowed' : 'pointer' }}>
                <input type="checkbox" disabled={m.soon} checked={!!mods[m.key] && !m.soon} onChange={(e) => setMods((x) => ({ ...x, [m.key]: e.target.checked }))} />
                <span>{ur ? m.ur : m.en}{m.soon && <span className="s-help" style={{ display: 'inline', marginInlineStart: 4 }}>({ur ? 'جلد آ رہا ہے' : 'coming soon'})</span>}<small>{ur ? m.hintUr : m.hintEn}</small></span>
              </label>
            ))}
          </div>
        </section>
        {hr}

        <section data-spot="setup.receipt">
          <label style={{ marginTop: 0 }}>{ur ? 'رسید کے آخر کا متن (اختیاری)' : 'Receipt footer text (optional)'}</label>
          <textarea rows={2} value={f.receiptFooter} onChange={(e) => set('receiptFooter', e.target.value)} placeholder={ur ? 'مثلاً: خریداری کا شکریہ!' : 'e.g. Thank you for shopping with us!'} />
          <p className="s-help">{ur ? 'لوگو اور رنگ بعد میں بزنس ایڈمن خود Settings سے لگا سکتا ہے۔' : 'Logo and colour can be set later by the Business Admin from Settings.'}</p>
        </section>
        {hr}

        <section data-spot="setup.admin">
          <div className="s-form-2">
            <div><label style={{ marginTop: 0 }}>{ur ? 'بزنس ایڈمن یوزر نیم' : 'Business Admin username'} *</label><input type="text" className="latin" value={f.adminUser} onChange={(e) => set('adminUser', e.target.value)} autoComplete="off" /></div>
            <div><label style={{ marginTop: 0 }}>{ur ? 'بزنس ایڈمن پاس ورڈ' : 'Business Admin password'} *</label><input type="password" className="latin" value={f.adminPass} onChange={(e) => set('adminPass', e.target.value)} autoComplete="new-password" placeholder={ur ? 'کم از کم 8 حروف' : 'min 8 characters'} /></div>
          </div>
          <p className="s-help">{ur ? 'یہ مالک کا لاگ ان ہے — اسے ہر چیز کی اجازت ہوتی ہے۔ عملے کے اکاؤنٹ بعد میں Staff صفحے سے بنائیں۔' : "This is the owner's login -- it can do everything. Add staff accounts later from the Staff page."}</p>
        </section>

        {msg && <div className={`s-alert ${msg.kind}`} style={{ marginTop: 14 }} role="status">{msg.text}</div>}
        <button className="s-btn primary lg" data-spot="setup.finish" style={{ width: '100%', marginTop: 16 }} onClick={finish} disabled={msg?.kind === 'success'}>{ur ? 'کاروبار بنائیں اور سیٹ اپ مکمل کریں' : 'Create business & finish setup'}</button>
      </div>
    </div>
  );
}
