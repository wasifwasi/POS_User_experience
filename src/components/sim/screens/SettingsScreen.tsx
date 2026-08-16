'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';
import { SimShell } from '../SimShell';
import { BUSINESS } from '@/lib/demoData';

type Panel = 'store' | 'receipt' | 'backups' | 'export' | 'update' | 'data' | 'locations';
type Paper = '80mm' | '58mm' | 'a4';
type Receipt = {
  paper: Paper; title: string; showLogo: boolean; tagline: string; ntn: string;
  showCustomer: boolean; showCashier: boolean; showPrintDate: boolean;
  footer: string; terms: string; qr: boolean; poweredBy: boolean;
};
type Backup = { when: string; size: string };

const PANELS: { key: Panel; en: string; ur: string }[] = [
  { key: 'store', en: 'Store settings', ur: 'دکان کی ترتیبات' },
  { key: 'receipt', en: 'Receipt / invoice', ur: 'رسید / انوائس' },
  { key: 'backups', en: 'Backups', ur: 'بیک اپ' },
  { key: 'export', en: 'Export data', ur: 'ڈیٹا ایکسپورٹ' },
  { key: 'update', en: 'Software update', ur: 'سافٹ ویئر اپڈیٹ' },
  { key: 'data', en: 'Data folder', ur: 'ڈیٹا فولڈر' },
  { key: 'locations', en: 'Multi-location', ur: 'کئی برانچیں' },
];
const RECEIPT_DEFAULT: Receipt = {
  paper: '80mm', title: 'SALE RECEIPT', showLogo: true, tagline: 'Packages Mall · Shop G-14', ntn: BUSINESS.ntn,
  showCustomer: true, showCashier: true, showPrintDate: true,
  footer: 'Thank you for shopping with us!', terms: 'Exchange within 7 days with receipt. No cash refunds on sale items.', qr: false, poweredBy: true,
};
const BACKUPS_DEFAULT: Backup[] = [
  { when: '15 Aug 2026, 7:50 PM', size: '2.4 MB' },
  { when: '14 Aug 2026, 8:02 PM', size: '2.4 MB' },
  { when: '13 Aug 2026, 7:41 PM', size: '2.3 MB' },
];
const EXPORTS: { key: string; en: string; ur: string }[] = [
  { key: 'inventory', en: 'Inventory (items)', ur: 'انوینٹری (آئٹمز)' },
  { key: 'sales', en: 'Sales (line items)', ur: 'فروخت (ہر آئٹم کی سطر)' },
  { key: 'customers', en: 'Customers', ur: 'گاہک' },
  { key: 'credit', en: 'Customer credit / udhaar ledger', ur: 'گاہکوں کا ادھار کھاتہ' },
  { key: 'suppliers', en: 'Suppliers', ur: 'سپلائرز' },
  { key: 'quotations', en: 'Quotations', ur: 'کوٹیشنز' },
  { key: 'expenses', en: 'Expenses', ur: 'اخراجات' },
  { key: 'returns', en: 'Returns / refunds', ur: 'واپسی / ریفنڈ' },
  { key: 'cashups', en: 'Cashups (till sessions)', ur: 'کیش گنتی (دراز سیشن)' },
  { key: 'staff', en: 'Staff / users', ur: 'عملہ / صارفین' },
];
const PAPER_W: Record<Paper, number> = { '58mm': 180, '80mm': 240, a4: 300 };

export function SettingsScreen() {
  const { lang, scene, sceneKey, onEvent } = useSim();
  const [panel, setPanel] = useState<Panel>('store');
  // store
  const [currency, setCurrency] = useState('PKR');
  const [taxRate, setTaxRate] = useState('0');
  const [color, setColor] = useState('#c2410c');
  const [logoName, setLogoName] = useState<string | null>(null);
  const [storeSaved, setStoreSaved] = useState(false);
  // receipt
  const [rc, setRc] = useState<Receipt>(RECEIPT_DEFAULT);
  const [receiptSaved, setReceiptSaved] = useState(false);
  // backups
  const [backups, setBackups] = useState<Backup[]>(BACKUPS_DEFAULT);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [restoreConfirm, setRestoreConfirm] = useState<null | { from: string }>(null);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);
  const [restoreFile, setRestoreFile] = useState<string | null>(null);
  const [recoveryKey, setRecoveryKey] = useState('');
  // export
  const [exported, setExported] = useState<string | null>(null);
  // update
  const [upd, setUpd] = useState<'idle' | 'checking' | 'available' | 'confirm' | 'installing'>('idle');
  // data folder
  const [dataPath, setDataPath] = useState('D:\\YarstackLedger\\data');
  const [moveConfirm, setMoveConfirm] = useState(false);
  const [moveMsg, setMoveMsg] = useState<string | null>(null);
  // locations
  const [locName, setLocName] = useState('Packages Mall');
  const [locSaved, setLocSaved] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const s = scene as { panel?: Panel; updateAvailable?: boolean };
    setPanel(s.panel ?? 'store');
    setCurrency('PKR'); setTaxRate('0'); setColor('#c2410c'); setLogoName(null); setStoreSaved(false);
    setRc(RECEIPT_DEFAULT); setReceiptSaved(false);
    setBackups(BACKUPS_DEFAULT); setBackupMsg(null); setRestoreConfirm(null); setRestoreMsg(null); setRestoreFile(null); setRecoveryKey('');
    setExported(null);
    setUpd(s.updateAvailable ? 'available' : 'idle');
    setDataPath('D:\\YarstackLedger\\data'); setMoveConfirm(false); setMoveMsg(null);
    setLocName('Packages Mall'); setLocSaved(false); setSyncMsg(null); setSyncing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  useEffect(() => {
    if (upd !== 'checking') return;
    const id = window.setTimeout(() => setUpd('available'), 800);
    return () => window.clearTimeout(id);
  }, [upd]);

  const R = (patch: Partial<Receipt>) => { setRc((r) => ({ ...r, ...patch })); setReceiptSaved(false); };
  const ur = lang === 'ur';
  const backupNow = () => {
    setBackups((b) => [{ when: ur ? '16 اگست 2026، 2:41 PM' : '16 Aug 2026, 2:41 PM', size: '2.4 MB' }, ...b]);
    setBackupMsg(ur ? 'ابھی بیک اپ ہو گیا۔' : 'Backed up just now.'); onEvent?.('set.backup');
  };
  const doRestore = () => { setRestoreConfirm(null); setRestoreMsg(ur ? 'بحال ہو گیا۔ ایپ دوبارہ لوڈ ہو رہی ہے… (آپ کو دوبارہ لاگ ان کرنا ہوگا)' : 'Restored. Reloading… (you will need to log in again)'); };

  return (
    <SimShell updateDot={upd === 'available' || upd === 'confirm'}>
      <div className="s-content">
        <div className="s-tabs" data-spot="set.tabs" role="tablist">
          {PANELS.map((p) => <button key={p.key} role="tab" className={panel === p.key ? 'active' : ''} onClick={() => setPanel(p.key)}>{ur ? p.ur : p.en}</button>)}
        </div>

        {/* ── Store ── */}
        {panel === 'store' && (
          <div className="s-card" data-spot="set.store" style={{ maxWidth: 560, padding: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'دکان کی ترتیبات' : 'Store settings'}</h3>
            <p className="s-help" style={{ marginBottom: 12 }}>{ur ? 'کاروبار کی قسم اور ماڈیولز سیٹ اپ کے وقت طے ہوتے ہیں۔ انہیں بدلنے کے لیے اُس سے رابطہ کریں جس نے POS انسٹال کیا۔' : 'Business type and modules are set during setup. To change those, contact whoever set up your POS.'}</p>
            <div className="s-form-2">
              <div><label>{ur ? 'کرنسی' : 'Currency'}</label><input type="text" className="latin" value={currency} onChange={(e) => { setCurrency(e.target.value); setStoreSaved(false); }} /></div>
              <div data-spot="set.store.tax">
                <label>{ur ? 'ٹیکس کی شرح (%)' : 'Tax rate (%)'}</label>
                <input type="number" step="0.01" className="num" value={taxRate} onChange={(e) => { setTaxRate(e.target.value); setStoreSaved(false); }} />
                <p className="s-help">{ur ? 'قیمتوں پر لگنے والا ٹیکس۔ آئٹمز کی اپنی شرح بھی ہو سکتی ہے، انوینٹری سے سیٹ کریں۔' : 'The tax added to your prices. Items can have their own rate too, set from Inventory.'}</p>
              </div>
            </div>
            <div data-spot="set.store.color">
              <label>{ur ? 'آپ کی دکان کا رنگ' : "Your shop's color"}</label>
              <div className="s-row">
                <input type="color" value={color} onChange={(e) => { setColor(e.target.value); setStoreSaved(false); }} style={{ height: 38, width: 120, padding: 4, border: '1px solid var(--s-border)', borderRadius: 6, background: '#fff' }} aria-label="Shop color" />
                <span className="latin s-help" style={{ margin: 0 }}>{color}</span>
                <span style={{ width: 24, height: 24, borderRadius: 6, background: color, border: '1px solid var(--s-border)' }} />
              </div>
              <p className="s-help">{ur ? 'سائیڈ بار اور رسیدوں پر نظر آتا ہے۔' : 'Shows on the sidebar and receipts.'}</p>
            </div>
            <div data-spot="set.store.logo">
              <label>{ur ? 'آپ کا لوگو' : 'Your logo'}</label>
              <div className="s-row" style={{ alignItems: 'flex-start' }}>
                <div style={{ width: 64, height: 50, border: '1px solid var(--s-border)', borderRadius: 6, background: '#fdfaf6', display: 'grid', placeItems: 'center', fontWeight: 800, color, fontSize: 18 }} aria-label="Logo preview">{logoName ? '✓' : BUSINESS.name[0]}</div>
                <div style={{ flex: 1 }}>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { setLogoName(e.target.files?.[0]?.name ?? null); setStoreSaved(false); }} style={{ fontSize: 12 }} />
                  <p className="s-help">{logoName ? (ur ? `منتخب: ${logoName}` : `Selected: ${logoName}`) : (ur ? 'PNG، JPG یا WebP۔ رسید کے اوپر اور سائیڈ بار میں چھپتا ہے۔' : 'PNG, JPG or WebP. Printed at the top of receipts and shown in the sidebar.')}</p>
                </div>
              </div>
            </div>
            {storeSaved && <div className="s-alert success" style={{ marginTop: 12 }}>{ur ? 'محفوظ ہو گیا۔ برانڈنگ کی تبدیلی ہر جگہ دیکھنے کے لیے ایپ دوبارہ کھولیں (یا صفحہ بدل کر واپس آئیں)۔' : 'Saved. Reopen the app (or switch pages and back) to see branding changes everywhere.'}</div>}
            <button className="s-btn primary" style={{ marginTop: 14 }} onClick={() => { setStoreSaved(true); onEvent?.('set.store.save'); }}>{ur ? 'ترتیبات محفوظ کریں' : 'Save settings'}</button>
          </div>
        )}

        {/* ── Receipt ── */}
        {panel === 'receipt' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, alignItems: 'start' }}>
            <div className="s-card" data-spot="set.receipt" style={{ padding: 18 }}>
              <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'رسید / انوائس' : 'Receipt / invoice'}</h3>
              <p className="s-help" style={{ marginBottom: 12 }}>{ur ? 'کاغذ کی سائز، الفاظ اور کون سے خانے چھپیں — سب آپ کے ہاتھ میں۔ اگلی رسید سے لاگو، ری اسٹارٹ کی ضرورت نہیں۔' : 'Full control over what prints on the paper (or PDF) receipt — paper size, wording, and which fields show. Changes apply to the next sale printed; nothing needs a restart.'}</p>
              <div data-spot="set.receipt.paper">
                <label>{ur ? 'کاغذ کی سائز' : 'Paper size'}</label>
                <select value={rc.paper} onChange={(e) => R({ paper: e.target.value as Paper })}>
                  <option value="80mm">{ur ? '80mm تھرمل رول (عام)' : '80mm thermal roll (standard)'}</option>
                  <option value="58mm">{ur ? '58mm تھرمل رول (چھوٹا)' : '58mm thermal roll (narrow)'}</option>
                  <option value="a4">{ur ? 'A4 (لیزر/انک جیٹ)' : 'A4 (laser/inkjet)'}</option>
                </select>
              </div>
              <div data-spot="set.receipt.title">
                <label>{ur ? 'انوائس کا عنوان' : 'Invoice title'}</label>
                <input type="text" className="latin" value={rc.title} onChange={(e) => R({ title: e.target.value })} placeholder="e.g. SALE RECEIPT, TAX INVOICE, CASH BILL" />
                <p className="s-help">{ur ? 'انوائس کی تفصیل کے اوپر چھپنے والا لیبل۔ جو آپ کے کاروبار کو جچے وہ لکھیں۔' : 'The badge printed above the invoice details. Call it whatever fits how you do business.'}</p>
              </div>
              <label className="s-check" style={{ marginTop: 10 }}><input type="checkbox" checked={rc.showLogo} onChange={(e) => R({ showLogo: e.target.checked })} /><span>{ur ? 'رسید کے اوپر اپنا لوگو دکھائیں' : 'Show your logo at the top of receipts'}</span></label>
              <label>{ur ? 'کاروبار کے نام کے نیچے ٹیگ لائن (اختیاری)' : 'Tagline shown under your business name (optional)'}</label>
              <input type="text" value={rc.tagline} onChange={(e) => R({ tagline: e.target.value })} placeholder={ur ? 'مثلاً: 1998 سے معیاری جوتے' : 'e.g. Quality shoes since 1998'} />
              <label>{ur ? 'NTN / STRN (ٹیکس رجسٹریشن نمبر، اختیاری)' : 'NTN / STRN (tax registration number, optional)'}</label>
              <input type="text" className="latin" value={rc.ntn} onChange={(e) => R({ ntn: e.target.value })} placeholder="e.g. 1234567-8" />
              <p className="s-help">{ur ? 'بھریں تو کاروبار کے نام کے نیچے چھپے گا۔ دکان کا پتہ اور فون بھی یہیں چھپتے ہیں۔' : "Printed under your business name if you fill this in. Your shop's address and phone number print here too, if on file."}</p>
              <label>{ur ? 'انوائس کی تفصیل میں کون سے خانے چھپیں' : 'Which fields print on the invoice details block'}</label>
              <label className="s-check"><input type="checkbox" checked={rc.showCustomer} onChange={(e) => R({ showCustomer: e.target.checked })} /><span>{ur ? 'گاہک کا نام' : 'Customer name'}</span></label>
              <label className="s-check"><input type="checkbox" checked={rc.showCashier} onChange={(e) => R({ showCashier: e.target.checked })} /><span>{ur ? 'کیشیئر کا نام' : 'Cashier name'}</span></label>
              <label className="s-check"><input type="checkbox" checked={rc.showPrintDate} onChange={(e) => R({ showPrintDate: e.target.checked })} /><span>{ur ? 'پرنٹ کی تاریخ' : 'Print date'}<small>{ur ? 'انوائس کی تاریخ سے الگ — بعد میں دوبارہ پرنٹ کرتے وقت کام آتی ہے' : 'Separate from invoice date — useful when reprinting later'}</small></span></label>
              <label>{ur ? 'رسید کے آخر میں چھپنے والا پیغام' : 'Message printed at the bottom of receipts'}</label>
              <textarea rows={2} value={rc.footer} onChange={(e) => R({ footer: e.target.value })} placeholder={ur ? 'مثلاً: خریداری کا شکریہ!' : 'e.g. Thank you for shopping with us!'} />
              <label>{ur ? 'اس کے نیچے اضافی ہدایات (واپسی کی پالیسی، وارنٹی وغیرہ)' : 'Extra instructions below that (return policy, warranty terms, etc.)'}</label>
              <textarea rows={2} value={rc.terms} onChange={(e) => R({ terms: e.target.value })} placeholder={ur ? 'مثلاً: رسید کے ساتھ 7 دن میں تبدیلی۔' : 'e.g. Exchange within 7 days with receipt. No cash refunds on sale items.'} />
              <div data-spot="set.receipt.qr" style={{ marginTop: 10 }}>
                <label className="s-check"><input type="checkbox" checked={rc.qr} onChange={(e) => R({ qr: e.target.checked })} /><span>{ur ? 'رسید پر QR کوڈ چھاپیں' : 'Print a QR code on receipts'}</span></label>
                <p className="s-help">{ur ? 'اس میں انوائس نمبر، تاریخ، کل رقم اور کاروبار کا نام ہوتا ہے تاکہ کوئی بھی اسکین کر کے رسید کی تصدیق کر سکے۔ یہ ایک سادہ تصدیقی کوڈ ہے، FBR ای انوائسنگ نہیں — اس کے لیے FBR کی اپنی POS رجسٹریشن الگ سے درکار ہے۔' : "Encodes the invoice number, date, total and your business name, so anyone can scan it to double-check a receipt. This is a plain verification code, not FBR e-invoicing — that requires registering for FBR's own POS integration separately."}</p>
              </div>
              <label className="s-check" data-spot="set.receipt.powered" style={{ marginTop: 10 }}><input type="checkbox" checked={rc.poweredBy} onChange={(e) => R({ poweredBy: e.target.checked })} /><span>{ur ? 'آخر میں "Powered by Yarstack Ledger" دکھائیں' : 'Show "Powered by Yarstack Ledger" at the bottom'}</span></label>
              {receiptSaved && <div className="s-alert success" style={{ marginTop: 12 }}>{ur ? 'محفوظ ہو گیا۔ نئی رسیدیں فوراً یہی استعمال کریں گی۔' : 'Saved. New receipts will use this right away.'}</div>}
              <button className="s-btn primary" style={{ marginTop: 14 }} onClick={() => { setReceiptSaved(true); onEvent?.('set.receipt.save'); }}>{ur ? 'رسید کی ترتیبات محفوظ کریں' : 'Save receipt settings'}</button>
            </div>

            {/* live preview */}
            <div style={{ position: 'sticky', top: 0 }}>
              <div className="s-help" style={{ marginBottom: 6, textAlign: 'center' }}>{ur ? 'براہِ راست پیش منظر — ٹوگل بدلیں تو فوراً بدلتا ہے' : 'Live preview — updates as you change the options'}{' · '}<span className="latin">{rc.paper === 'a4' ? 'A4' : rc.paper}</span></div>
              <div className="s-receipt latin" dir="ltr" data-spot="set.receipt.preview" style={{ width: PAPER_W[rc.paper], transition: 'width .2s', fontSize: rc.paper === '58mm' ? 9.5 : 11 }}>
                {rc.showLogo && <div className="c"><div style={{ width: 34, height: 34, margin: '0 auto 4px', borderRadius: 6, background: color, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontFamily: 'Segoe UI, sans-serif' }}>{BUSINESS.name[0]}</div></div>}
                <div className="c" style={{ fontWeight: 700, fontSize: rc.paper === '58mm' ? 11 : 12.5 }}>{BUSINESS.name}</div>
                {rc.tagline && <div className="c">{rc.tagline}</div>}
                <div className="c">Ph: {BUSINESS.phone}</div>
                {rc.ntn && <div className="c">NTN/STRN: {rc.ntn}</div>}
                <hr />
                <div className="c" style={{ fontWeight: 700, letterSpacing: '.06em', border: '1px solid #222', display: 'inline-block', padding: '0 6px', margin: '0 auto', position: 'relative', left: '50%', transform: 'translateX(-50%)' }}>{rc.title || 'SALE RECEIPT'}</div>
                <div style={{ marginTop: 4 }}>Invoice: INV-20260816-0007</div>
                <div>Date: 16 Aug 2026 2:22 PM</div>
                {rc.showCustomer && <div>Customer: Walk-in Customer</div>}
                {rc.showCashier && <div>Cashier: Bilal Khan</div>}
                {rc.showPrintDate && <div>Printed: 16 Aug 2026 2:41 PM</div>}
                <hr />
                <table style={{ width: '100%' }}>
                  <tbody>
                    <tr><td>Fast Charger 25W ×1</td><td style={{ textAlign: 'right' }}>1,899</td></tr>
                    <tr><td>Tempered Glass ×2</td><td style={{ textAlign: 'right' }}>1,000</td></tr>
                    <tr><td>Earbuds Pro ×1</td><td style={{ textAlign: 'right' }}>1,800</td></tr>
                  </tbody>
                </table>
                <hr />
                <table style={{ width: '100%' }}><tbody>
                  <tr><td>Subtotal</td><td style={{ textAlign: 'right' }}>4,699</td></tr>
                  <tr><td>Tax ({Number(taxRate) || 0}%)</td><td style={{ textAlign: 'right' }}>{Math.round(4699 * (Number(taxRate) || 0) / 100).toLocaleString()}</td></tr>
                  <tr><td style={{ fontWeight: 700 }}>TOTAL</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{currency} {(4699 + Math.round(4699 * (Number(taxRate) || 0) / 100)).toLocaleString()}</td></tr>
                  <tr><td>Cash</td><td style={{ textAlign: 'right' }}>5,000</td></tr>
                  <tr><td>Change</td><td style={{ textAlign: 'right' }}>{(5000 - 4699 - Math.round(4699 * (Number(taxRate) || 0) / 100)).toLocaleString()}</td></tr>
                </tbody></table>
                <hr />
                {rc.footer && <div className="c">{rc.footer}</div>}
                {rc.terms && <div className="c" style={{ fontSize: '0.9em', marginTop: 2 }}>{rc.terms}</div>}
                {rc.qr && (
                  <div className="c" style={{ marginTop: 6 }}>
                    <div style={{ width: 56, height: 56, margin: '0 auto', background: 'repeating-conic-gradient(#222 0 25%, #fff 0 50%) 0 0 / 8px 8px', border: '3px solid #fff', outline: '1px solid #222' }} aria-label="QR code" />
                    <div style={{ fontSize: '0.85em' }}>scan to verify</div>
                  </div>
                )}
                {rc.poweredBy && <div className="c" style={{ marginTop: 6, fontSize: '0.85em', color: '#666' }}>Powered by Yarstack Ledger</div>}
              </div>
            </div>
          </div>
        )}

        {/* ── Backups ── */}
        {panel === 'backups' && (
          <div className="s-card" data-spot="set.backups" style={{ maxWidth: 600, padding: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'بیک اپ' : 'Backups'}</h3>
            <p className="s-help" style={{ marginBottom: 12 }}>{ur ? 'آپ کا ڈیٹا روزانہ خود بخود بیک اپ ہوتا ہے۔ کوئی بڑا کام (جیسے سب قیمتیں بدلنا) کرنے سے پہلے "ابھی بیک اپ کریں" دبائیں۔' : 'Your data is backed up automatically once a day. Use "Back up now" before doing something big, like a bulk price change.'}</p>
            <button className="s-btn" data-spot="set.backups.now" onClick={backupNow}>{ur ? 'ابھی بیک اپ کریں' : 'Back up now'}</button>
            {backupMsg && <div className="s-alert success" style={{ marginTop: 10 }}>{backupMsg}</div>}
            <div style={{ marginTop: 14 }} data-spot="set.backups.table">
              <table>
                <thead><tr><th>{ur ? 'کب' : 'When'}</th><th>{ur ? 'سائز' : 'Size'}</th><th /></tr></thead>
                <tbody>
                  {backups.map((b, i) => (
                    <tr key={i}>
                      <td className="num">{b.when}</td>
                      <td className="num">{b.size}</td>
                      <td style={{ whiteSpace: 'nowrap', textAlign: 'end' }}>
                        <button className="s-btn sm" onClick={() => setBackupMsg(ur ? `ڈاؤن لوڈ شروع: backup-${i + 1}.enc` : `Downloading backup-${i + 1}.enc…`)}>{ur ? 'ڈاؤن لوڈ' : 'Download'}</button>{' '}
                        <button className="s-btn sm" onClick={() => { setRestoreMsg(null); setRestoreConfirm({ from: b.when }); }}>{ur ? 'بحال کریں' : 'Restore'}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="s-help" style={{ marginTop: 6 }}>+ 4 {ur ? 'پرانے بیک اپ، 30 دن تک محفوظ رہتے ہیں۔' : 'older backup(s), kept for 30 days.'}</p>
            </div>
            {restoreConfirm && (
              <div className="s-alert warn" style={{ marginTop: 10 }}>
                <b>{ur ? 'اس بیک اپ سے ڈیٹا بحال کریں؟' : 'Restore your data from this backup?'}</b> <span className="num">({restoreConfirm.from})</span>
                <p style={{ marginTop: 4 }}>{ur ? 'ایپ میں جو کچھ ابھی ہے وہ سب اس بیک اپ سے بدل (REPLACE) دیا جائے گا۔ پہلے موجودہ ڈیٹا کی حفاظتی کاپی خود بخود لی جاتی ہے، پھر بھی یہ غلطی سے دبانے والی چیز نہیں۔ مکمل ہونے پر آپ لاگ آؤٹ ہو کر دوبارہ لاگ ان کریں گے۔' : "Everything currently in the app will be REPLACED with what's in this backup. A safety copy of your current data is taken automatically first, but this still isn't something to click by accident. You'll be logged out and need to log back in once it's done."}</p>
                <div className="s-row" style={{ marginTop: 8 }}>
                  <button className="s-btn danger sm" onClick={doRestore}>{ur ? 'ہاں، بحال کریں' : 'Yes, restore'}</button>
                  <button className="s-btn sm" onClick={() => setRestoreConfirm(null)}>{ur ? 'منسوخ' : 'Cancel'}</button>
                </div>
              </div>
            )}
            {restoreMsg && <div className="s-alert success" style={{ marginTop: 10 }}>{restoreMsg}</div>}

            <div data-spot="set.backups.restore" style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--s-border)' }}>
              <label style={{ marginTop: 0 }}>{ur ? 'بیک اپ فائل سے بحال کریں' : 'Restore from a backup file'}</label>
              <p className="s-help" style={{ marginBottom: 6 }}>{ur ? 'کہیں اور رکھی بیک اپ فائل ہے (USB، Yarstack سپورٹ کی بھیجی ہوئی، یا کسی دوسرے PC کی)؟ اوپر کی فہرست کے بجائے یہاں چنیں۔' : 'Have a backup file saved elsewhere (USB stick, a file Yarstack support sent you, one from a replacement PC)? Pick it here instead of from the list above.'}</p>
              <input type="file" accept=".enc" onChange={(e) => setRestoreFile(e.target.files?.[0]?.name ?? null)} style={{ fontSize: 12 }} />
              <input type="text" className="latin" style={{ marginTop: 8 }} value={recoveryKey} onChange={(e) => setRecoveryKey(e.target.value)} placeholder={ur ? 'ریکوری کی (صرف تب درکار جب فائل کسی دوسرے PC کی ہو)' : 'Recovery key (only needed if this file is from a different PC)'} />
              <button className="s-btn" style={{ marginTop: 10 }} onClick={() => { setRestoreMsg(null); setRestoreConfirm({ from: restoreFile ?? 'backup-2026-08-10.enc' }); }}>{ur ? 'اس فائل سے بحال کریں' : 'Restore from this file'}</button>
            </div>
          </div>
        )}

        {/* ── Export ── */}
        {panel === 'export' && (
          <div className="s-card" data-spot="set.export" style={{ maxWidth: 560, padding: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'ڈیٹا ایکسپورٹ' : 'Export data'}</h3>
            <p className="s-help" style={{ marginBottom: 12 }}>{ur ? 'اپنے ڈیٹا کا کوئی بھی حصہ سادہ CSV فائل (Excel میں کھلتی ہے) کے طور پر ڈاؤن لوڈ کریں — اکاؤنٹنٹ کے لیے، رپورٹ کے لیے، یا اپنی الگ کاپی رکھنے کے لیے۔' : 'Download any part of your data as a plain CSV file (opens in Excel) — for your accountant, for a report, or just to keep your own copy outside the app.'}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {EXPORTS.map((m) => (
                <button key={m.key} className="s-btn" style={{ justifyContent: 'space-between', textAlign: 'start' }} onClick={() => { setExported(m.key); onEvent?.('set.export'); }}>
                  <span>{ur ? m.ur : m.en}</span><span className="s-help latin" style={{ margin: 0 }}>.csv ↓</span>
                </button>
              ))}
            </div>
            {exported && <div className="s-alert success" style={{ marginTop: 12 }}>{ur ? `ڈاؤن لوڈ شروع: ${exported}-2026-08-16.csv` : `Downloading ${exported}-2026-08-16.csv…`}</div>}
            <p className="s-help" style={{ marginTop: 10 }}>{ur ? 'فائلیں UTF-8 with BOM میں ہوتی ہیں تاکہ Excel اردو نام درست دکھائے۔' : 'Files are UTF-8 with BOM so Excel shows Urdu names correctly.'}</p>
          </div>
        )}

        {/* ── Update ── */}
        {panel === 'update' && (
          <div className="s-card" data-spot="set.update" style={{ maxWidth: 560, padding: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'سافٹ ویئر اپڈیٹ' : 'Software update'}</h3>
            <p className="s-help">{ur ? 'ابھی ورژن' : 'Currently running version'} <b className="latin" style={{ color: 'var(--s-text)' }}>2.4.1</b>{ur ? ' چل رہا ہے۔' : '.'}</p>
            {upd === 'idle' && <p className="s-help">{ur ? 'آپ تازہ ترین ورژن پر ہیں۔' : "You're on the latest version."}</p>}
            {upd === 'checking' && <p className="s-help">{ur ? 'چیک کیا جا رہا ہے…' : 'Checking...'}</p>}
            {(upd === 'available' || upd === 'confirm') && (
              <div style={{ marginTop: 8 }}>
                <p style={{ color: 'var(--s-success)', fontWeight: 700 }}>{ur ? 'اپڈیٹ دستیاب:' : 'Update available:'} <span className="latin">v2.5.0</span></p>
                <ul style={{ margin: '6px 0 0 18px', fontSize: 12, color: 'var(--s-muted)', paddingInlineStart: 18 }}>
                  <li>{ur ? 'رسیدوں پر اردو فونٹ بہتر' : 'Better Urdu font on printed receipts'}</li>
                  <li>{ur ? 'ادھار کھاتے میں WhatsApp یاددہانی' : 'WhatsApp reminder from the udhaar ledger'}</li>
                  <li>{ur ? 'انوینٹری میں بلک قیمت تبدیلی' : 'Bulk price change in Inventory'}</li>
                  <li>{ur ? 'چھوٹی خرابیاں درست' : 'Small bug fixes'}</li>
                </ul>
                {upd === 'available' && <button className="s-btn primary" style={{ marginTop: 10 }} onClick={() => setUpd('confirm')}>{ur ? 'ابھی اپڈیٹ کریں' : 'Update now'}</button>}
                {upd === 'confirm' && (
                  <div className="s-alert warn" style={{ marginTop: 10 }}>
                    <b>{ur ? 'v2.5.0 ابھی انسٹال کریں؟' : 'Install v2.5.0 now?'}</b>
                    <p style={{ marginTop: 4 }}>{ur ? 'انسٹالر ڈاؤن لوڈ ہو گا، SHA-256 اور دستخط کی تصدیق ہو گی، پھر ایپ بند ہو کر خود دوبارہ انسٹال اور کھل جائے گی۔ Windows بیچ میں اجازت مانگے گا — "Yes" دبائیں۔ پہلے کوئی جاری فروخت مکمل کر لیں۔' : 'The installer is downloaded, its SHA-256 and signature are verified, then the app exits, reinstalls and reopens itself. Windows will ask you to approve a permission prompt partway through — click "Yes". Finish any sale in progress first.'}</p>
                    <div className="s-row" style={{ marginTop: 8 }}>
                      <button className="s-btn primary sm" onClick={() => setUpd('installing')}>{ur ? 'ہاں، انسٹال کریں' : 'Yes, install'}</button>
                      <button className="s-btn sm" onClick={() => setUpd('available')}>{ur ? 'منسوخ' : 'Cancel'}</button>
                    </div>
                  </div>
                )}
                <p className="s-help" style={{ marginTop: 14 }}>{ur ? '"ابھی اپڈیٹ کریں" کام نہ کرے یا "signature could not be trusted" آئے؟ انسٹالر خود ڈاؤن لوڈ کر کے چلائیں — پہلی بار Windows "unknown publisher" دکھائے گا؛ More info ← Run anyway چنیں۔' : '"Update now" not working, or shows a "signature could not be trusted" error? Download and run the installer yourself instead — Windows will show an "unknown publisher" warning the first time; choose More info → Run anyway.'}</p>
                <button className="s-btn link" style={{ marginTop: 4, paddingInlineStart: 0 }}>{ur ? 'انسٹالر خود ڈاؤن لوڈ کریں' : 'Download installer manually'} <span className="latin">(v2.5.0)</span></button>
              </div>
            )}
            {upd === 'installing' && <div className="s-alert success" style={{ marginTop: 10 }}>{ur ? 'v2.5.0 ڈاؤن لوڈ اور تصدیق ہو رہی ہے… واپس آنے پر یہ صفحہ خود بخود دوبارہ لوڈ ہو گا۔' : 'Downloading and verifying v2.5.0… this page will reload automatically once it is back up.'}</div>}
            {upd !== 'installing' && <button className="s-btn" data-spot="set.update.check" style={{ marginTop: 12 }} disabled={upd === 'checking'} onClick={() => { setUpd('checking'); onEvent?.('set.update.check'); }}>{upd === 'checking' ? (ur ? 'چیک ہو رہا ہے…' : 'Checking...') : (ur ? 'اپڈیٹ چیک کریں' : 'Check for updates')}</button>}
          </div>
        )}

        {/* ── Data folder ── */}
        {panel === 'data' && (
          <div className="s-card" data-spot="set.data" style={{ maxWidth: 560, padding: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'ڈیٹا فولڈر' : 'Data folder'}</h3>
            <p className="s-help">{ur ? 'اس کمپیوٹر پر آپ کا ڈیٹا بیس، رسیدیں اور بیک اپ کہاں رکھے ہیں۔' : 'Where your database, receipts, and backups are stored on this computer.'}</p>
            <p className="latin" style={{ fontWeight: 600, margin: '8px 0' }}>D:\YarstackLedger\data</p>
            <div className="s-row">
              <input type="text" className="latin" value={dataPath} onChange={(e) => setDataPath(e.target.value)} dir="ltr" />
              <button className="s-btn" style={{ flex: '0 0 auto' }} onClick={() => setDataPath('E:\\Yarstack Ledger Data')}>{ur ? 'براؤز…' : 'Browse...'}</button>
            </div>
            <div data-spot="set.data.move" style={{ marginTop: 10 }}>
              <button className="s-btn" onClick={() => { setMoveMsg(null); setMoveConfirm(true); }}>{ur ? 'ڈیٹا یہاں منتقل کریں' : 'Move data here'}</button>
              <p className="s-help">{ur ? 'سب کچھ نئے فولڈر میں کاپی ہوتا ہے، پرانی کاپی حفاظت کے لیے وہیں رہتی ہے، اور ایپ دوبارہ کھولنی پڑتی ہے۔' : 'Copies everything to the new folder, keeps the old copy as a safety net, and needs an app restart to take effect.'}</p>
            </div>
            {moveConfirm && (
              <div className="s-alert warn" style={{ marginTop: 10 }}>
                <b>{ur ? 'سارا ڈیٹا یہاں کاپی کریں:' : 'Copy all your data to:'}</b> <span className="latin" dir="ltr">{dataPath}</span>
                <p style={{ marginTop: 4 }}>{ur ? 'موجودہ ڈیٹا حفاظتی کاپی کے طور پر اپنی جگہ رہے گا۔ منتقلی مکمل کرنے کے لیے ایپ بند کر کے دوبارہ کھولنی ہوگی۔ جاری رکھیں؟' : "Your current data stays where it is as a safety copy. You'll need to close and reopen the app for the move to take effect. Continue?"}</p>
                <div className="s-row" style={{ marginTop: 8 }}>
                  <button className="s-btn primary sm" onClick={() => { setMoveConfirm(false); setMoveMsg(ur ? `${dataPath} میں کاپی ہو گیا۔ ایپ بند کر کے دوبارہ کھولیں — پرانا ڈیٹا D:\\YarstackLedger\\data میں محفوظ ہے جب تک آپ خود نہ مٹائیں۔` : `Copied to ${dataPath}. Close and reopen the app to finish switching — your old data is still safely at D:\\YarstackLedger\\data until you delete it yourself.`); }}>{ur ? 'ہاں، کاپی کریں' : 'Yes, copy'}</button>
                  <button className="s-btn sm" onClick={() => setMoveConfirm(false)}>{ur ? 'منسوخ' : 'Cancel'}</button>
                </div>
              </div>
            )}
            {moveMsg && <div className="s-alert success latin" style={{ marginTop: 10 }}>{moveMsg}</div>}
          </div>
        )}

        {/* ── Multi-location ── */}
        {panel === 'locations' && (
          <div className="s-card" data-spot="set.locations" style={{ maxWidth: 560, padding: 18 }}>
            <h3 style={{ fontSize: 14, marginBottom: 6 }}>{ur ? 'کئی برانچیں' : 'Multi-location'}</h3>
            <p className="s-help" style={{ marginBottom: 10 }}>{ur ? 'ہر برانچ کی فروخت ایک جگہ ملا کر دکھاتا ہے۔ ہر برانچ ویسے بھی مکمل آف لائن چلتی رہتی ہے — یہ صرف مشترکہ نظارے پر اثر ڈالتا ہے، جو براؤزر سے دیکھا جاتا ہے، اس ٹِل سے نہیں۔' : 'This shows combined sales across every branch. Each branch keeps working perfectly offline either way — this only affects the combined view, checked from a browser, not this till.'}</p>
            <label>{ur ? 'اس برانچ کا نام' : "This location's name"}</label>
            <input type="text" value={locName} onChange={(e) => { setLocName(e.target.value); setLocSaved(false); }} placeholder={ur ? 'مثلاً: ڈاؤن ٹاؤن برانچ' : 'e.g. Downtown Branch'} />
            <button className="s-btn" style={{ marginTop: 10 }} onClick={() => setLocSaved(true)}>{ur ? 'نام محفوظ کریں' : 'Save name'}</button>
            {locSaved && <div className="s-alert success" style={{ marginTop: 10 }}>{ur ? 'نام محفوظ ہو گیا۔' : 'Name saved.'}</div>}
            <div data-spot="set.locations.sync" style={{ marginTop: 14 }}>
              <div className="s-help">
                <span className="s-badge success">{ur ? 'جڑا ہوا' : 'connected'}</span>{' '}
                {ur ? 'آخری سنک 2 منٹ پہلے · 0 باقی' : 'Last synced 2 min ago · 0 pending'}
              </div>
              <p className="s-help" style={{ marginTop: 6 }}>{ur ? 'مشترکہ ڈیش بورڈ:' : 'Combined dashboard:'} <a href="#" onClick={(e) => e.preventDefault()} className="latin" style={{ color: 'var(--s-primary)' }}>https://hq.yarstack.com/raza-mobile</a></p>
              <button className="s-btn" style={{ marginTop: 10 }} disabled={syncing} onClick={() => { setSyncing(true); setSyncMsg(null); window.setTimeout(() => { setSyncing(false); setSyncMsg(ur ? 'سنک مکمل — 14 ریکارڈ بھیجے گئے۔' : 'Synced -- 14 record(s) sent.'); }, 700); onEvent?.('set.sync'); }}>{syncing ? (ur ? 'سنک ہو رہا ہے…' : 'Syncing...') : (ur ? 'ابھی سنک کریں' : 'Sync now')}</button>
              {syncMsg && <div className="s-alert success" style={{ marginTop: 10 }}>{syncMsg}</div>}
            </div>
          </div>
        )}
      </div>
    </SimShell>
  );
}
