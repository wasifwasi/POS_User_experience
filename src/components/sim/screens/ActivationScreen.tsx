'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';

type Step = 'welcome' | 'request' | 'pending' | 'activate' | 'locked';
const TYPES: { v: string; en: string; ur: string }[] = [
  { v: 'retail', en: 'Retail shop', ur: 'ریٹیل دکان' },
  { v: 'clothing', en: 'Clothing store', ur: 'کپڑوں کی دکان' },
  { v: 'mobile_shop', en: 'Mobile shop', ur: 'موبائل شاپ' },
  { v: 'restaurant', en: 'Restaurant', ur: 'ریسٹورنٹ' },
  { v: 'wholesale', en: 'Wholesaler / distributor', ur: 'ہول سیلر / ڈسٹری بیوٹر' },
  { v: '', en: 'Not sure yet', ur: 'ابھی پتہ نہیں' },
];
const DEMO_KEY = '7K3M-Q9XZ-2BVR-8HTL';

function AgencyMark() {
  return (
    <div className="s-agency">
      <span aria-hidden style={{ width: 28, height: 28, borderRadius: 7, background: '#0f172a', color: '#38bdf8', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 14, fontFamily: 'Segoe UI, system-ui, sans-serif' }}>Y</span>
      <b className="latin">Yarstack Solutions</b>
    </div>
  );
}
function BrandFooter() {
  return (
    <div className="latin" style={{ marginTop: 22, textAlign: 'center', opacity: .8 }}>
      <div style={{ fontSize: 10.5, letterSpacing: '.08em', color: 'var(--s-muted)' }}>POWERED BY</div>
      <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Yarstack Solutions <span style={{ color: 'var(--s-muted)', fontWeight: 400 }}>·</span> <a href="#" onClick={(e) => e.preventDefault()} style={{ fontWeight: 500, fontSize: 12, color: 'var(--s-primary)' }}>yarstack.com</a></div>
    </div>
  );
}

export function ActivationScreen() {
  const { lang, scene, sceneKey, onEvent } = useSim();
  const ur = lang === 'ur';
  const [step, setStep] = useState<Step>('welcome');
  const [req, setReq] = useState({ business: '', name: '', phone: '', type: 'mobile_shop' });
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<null | { kind: 'success' | 'danger' | 'info'; text: string }>(null);

  useEffect(() => {
    const s = scene as { step?: Step };
    setStep(s.step ?? 'welcome'); setReq({ business: '', name: '', phone: '', type: 'mobile_shop' }); setKey(s.step === 'pending' ? DEMO_KEY : ''); setBusy(false); setMsg(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  useEffect(() => {
    if (!busy) return;
    const id = window.setTimeout(() => {
      setBusy(false);
      if (step === 'activate' || step === 'pending') { setMsg({ kind: 'success', text: ur ? 'ایکٹیویٹ ہو گیا۔ یہ PC اب لائسنس یافتہ ہے اور آف لائن چلتا ہے۔' : 'Activated. This PC is now licensed and works offline.' }); onEvent?.('act.activated'); }
      if (step === 'locked') setMsg({ kind: 'success', text: ur ? 'ادائیگی کی تصدیق ہو گئی — لائسنس دوبارہ کھل گیا۔ آپ کا سارا ڈیٹا ویسے کا ویسا ہے۔' : 'Payment confirmed — license unlocked. All your data is exactly as you left it.' });
    }, 800);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  const go = (s: Step) => { setStep(s); setMsg(null); setBusy(false); };

  return (
    <div className="s-center">
      <div className="s-auth-card" data-spot="act.card" style={{ maxWidth: 460 }}>
        <AgencyMark />

        {step === 'welcome' && (
          <div data-spot="act.welcome">
            <h1 style={{ textAlign: 'center' }}>{ur ? 'Yarstack Ledger میں خوش آمدید' : 'Welcome to Yarstack Ledger'}</h1>
            <p className="sub" style={{ textAlign: 'center' }}>{ur ? 'آف لائن فرسٹ پوائنٹ آف سیل، مقامی ریٹیل مارکیٹ کے لیے بنایا گیا۔ آئیے اس انسٹال کو ایکٹیویٹ کریں۔' : "Offline-first point of sale, built for the local retail market. Let's get this install activated."}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
              <button className="s-btn primary lg" data-spot="act.have-key" onClick={() => go('activate')}>{ur ? 'میرے پاس لائسنس کی ہے' : 'I have a license key'}</button>
              <button className="s-btn lg" data-spot="act.request" onClick={() => go('request')}>{ur ? 'مجھے ایک درخواست دینی ہے' : 'I need to request one'}</button>
            </div>
          </div>
        )}

        {step === 'request' && (
          <div data-spot="act.request-form">
            <h1>{ur ? 'لائسنس کی درخواست' : 'Request a license'}</h1>
            <p className="sub">{ur ? 'اپنے کاروبار کے بارے میں تھوڑا بتائیں۔ Yarstack Solutions ہر درخواست دیکھ کر اور ادائیگی کی تصدیق کر کے منظور کرتا ہے — عموماً چند گھنٹے لگتے ہیں، فوری نہیں۔' : 'Tell us a bit about your business. Yarstack Solutions reviews every request and confirms payment before approving it -- this usually takes a few hours, not instant.'}</p>
            <label>{ur ? 'کاروبار کا نام' : 'Business name'}</label>
            <input type="text" value={req.business} onChange={(e) => setReq({ ...req, business: e.target.value })} placeholder={ur ? 'مثلاً: رضا موبائل اینڈ فیشن' : 'e.g. Raza Mobile & Fashion'} autoFocus />
            <label>{ur ? 'آپ کا نام' : 'Your name'}</label>
            <input type="text" value={req.name} onChange={(e) => setReq({ ...req, name: e.target.value })} />
            <label>{ur ? 'فون نمبر' : 'Phone number'}</label>
            <input type="tel" className="latin" value={req.phone} onChange={(e) => setReq({ ...req, phone: e.target.value })} placeholder="03XX-XXXXXXX" />
            <div data-spot="act.request.type">
              <label>{ur ? 'یہ کس قسم کا کاروبار ہے؟' : 'What type of business is this?'}</label>
              <select value={req.type} onChange={(e) => setReq({ ...req, type: e.target.value })}>
                {TYPES.map((tp) => <option key={tp.v || 'none'} value={tp.v}>{ur ? tp.ur : tp.en}</option>)}
              </select>
              <p className="s-help">{ur ? 'منظوری کے بعد سیٹ اپ کے لیے مناسب ڈیفالٹ چن لیتا ہے — بعد میں سب کچھ خود بھی بدل سکتے ہیں۔' : 'Picks sensible defaults for your setup once approved -- you can still fine-tune everything yourself afterward.'}</p>
            </div>
            {msg && <div className={`s-alert ${msg.kind}`} style={{ marginTop: 10 }}>{msg.text}</div>}
            <button className="s-btn primary lg" style={{ width: '100%', marginTop: 14 }} onClick={() => {
              if (!req.business.trim() || !req.phone.trim()) return setMsg({ kind: 'danger', text: ur ? 'کاروبار کا نام اور فون نمبر درکار ہیں۔' : 'Business name and phone number are required.' });
              setKey(DEMO_KEY); go('pending'); onEvent?.('act.request');
            }}>{ur ? 'درخواست بھیجیں' : 'Submit request'}</button>
            <button className="s-btn" style={{ width: '100%', marginTop: 10 }} onClick={() => go('welcome')}>← {ur ? 'واپس' : 'Back'}</button>
          </div>
        )}

        {step === 'pending' && (
          <div data-spot="act.pending">
            <h1>{ur ? 'درخواست موصول ہو گئی' : 'Request received'}</h1>
            <p className="sub">{ur ? `شکریہ${req.business ? `، ${req.business}` : ''}! Yarstack Solutions ادائیگی کی تصدیق کر کے جلد آپ کا اکاؤنٹ منظور کر دے گا۔` : `Thanks${req.business ? `, ${req.business}` : ''}! Yarstack Solutions will confirm payment and approve your account shortly.`}</p>
            <label>{ur ? 'آپ کی لائسنس کی' : 'Your license key'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>{ur ? '— اسے محفوظ رکھیں، منظوری کے بعد یہی درکار ہوگی' : "-- save this, you'll need it once approved"}</span></label>
            <input type="text" readOnly value={key || DEMO_KEY} data-spot="act.pending-key" className="latin" dir="ltr" style={{ fontFamily: '"Courier New", monospace', textAlign: 'center', fontWeight: 700, letterSpacing: '.08em', fontSize: 15, background: '#fdfaf6' }} />
            {msg && <div className={`s-alert ${msg.kind}`} style={{ marginTop: 10 }}>{msg.text}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
              <button className="s-btn primary lg" disabled={busy} onClick={() => { setMsg(null); setBusy(true); }}>{busy ? <><span className="s-spin" /> {ur ? 'چیک ہو رہا ہے…' : 'Checking...'}</> : (ur ? 'میری منظوری ہو گئی — آگے بڑھیں' : "I've been approved -- continue")}</button>
              <button className="s-btn" onClick={() => go('welcome')}>← {ur ? 'شروع پر واپس' : 'Back to start'}</button>
            </div>
          </div>
        )}

        {step === 'activate' && (
          <div>
            <h1>{ur ? 'یہ انسٹالیشن ایکٹیویٹ کریں' : 'Activate this installation'}</h1>
            <p className="sub">{ur ? 'Yarstack Solutions کی دی ہوئی لائسنس کی درج کریں۔ صرف ایک بار انٹرنیٹ چاہیے — اس کے بعد ہر بار مکمل آف لائن چلتا ہے۔' : 'Enter the license key Yarstack Solutions provided. This needs an internet connection once -- every launch after that works fully offline.'}</p>
            <label>{ur ? 'لائسنس کی' : 'License key'}</label>
            <input type="text" data-spot="act.key-input" className="latin" dir="ltr" value={key} onChange={(e) => setKey(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" autoFocus style={{ fontFamily: '"Courier New", monospace', letterSpacing: '.08em', textAlign: 'center', fontSize: 15 }} onKeyDown={(e) => { if (e.key === 'Enter' && key.trim()) { setMsg(null); setBusy(true); } }} />
            {msg && <div className={`s-alert ${msg.kind}`} style={{ marginTop: 10 }}>{msg.text}</div>}
            <button className="s-btn primary lg" data-spot="act.activate" style={{ width: '100%', marginTop: 14 }} disabled={busy || !key.trim()} onClick={() => { setMsg(null); setBusy(true); onEvent?.('act.activate'); }}>
              {busy ? <><span className="s-spin" /> {ur ? 'ایکٹیویٹ ہو رہا ہے…' : 'Activating...'}</> : (ur ? 'ایکٹیویٹ کریں' : 'Activate')}
            </button>
            <button className="s-btn" style={{ width: '100%', marginTop: 10 }} onClick={() => go('request')}>← {ur ? 'کی نہیں ہے؟ درخواست دیں' : "Don't have a key? Request one"}</button>
          </div>
        )}

        {step === 'locked' && (
          <div data-spot="act.locked">
            <h1 style={{ textAlign: 'center', color: 'var(--s-danger)' }}>{ur ? 'لائسنس کی مدت ختم' : 'License expired'}</h1>
            <p className="sub" style={{ textAlign: 'center' }}>{ur ? 'یہ انسٹال لاک ہو گیا ہے، غالباً بلنگ کی مدت گزر گئی۔ آپ کا ڈیٹا محفوظ اور ویسے کا ویسا ہے — بس Yarstack Solutions کو ادائیگی کی تصدیق کرنی ہے، پھر یہ دوبارہ کھل جائے گا۔' : 'This install has been locked, most likely because a billing period lapsed. Your data is safe and untouched -- this just needs Yarstack Solutions to confirm payment before it can reopen.'}</p>
            {msg && <div className={`s-alert ${msg.kind}`} style={{ marginTop: 10 }}>{msg.text}</div>}
            <button className="s-btn primary lg" data-spot="act.locked.check" style={{ width: '100%', marginTop: 16 }} disabled={busy} onClick={() => { setMsg(null); setBusy(true); onEvent?.('act.recheck'); }}>
              {busy ? <><span className="s-spin" /> {ur ? 'چیک ہو رہا ہے…' : 'Checking...'}</> : (ur ? 'میں نے ادائیگی کر دی — ابھی چیک کریں' : "I've paid -- check now")}
            </button>
            <p className="s-help" style={{ textAlign: 'center', marginTop: 14 }}>{ur ? 'تجدید کے لیے yarstack.com پر Yarstack Solutions سے رابطہ کریں۔ ادائیگی پکڑنے کے لیے انٹرنیٹ درکار ہے۔' : 'Contact Yarstack Solutions at yarstack.com to renew. This needs an internet connection to detect payment.'}</p>
          </div>
        )}

        <BrandFooter />
      </div>
    </div>
  );
}
