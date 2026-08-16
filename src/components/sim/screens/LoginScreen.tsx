'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';
import { Ic } from '../icons';
import { BUSINESS } from '@/lib/demoData';

type Err = 'invalid' | 'throttled' | null;

export function LoginScreen() {
  const { lang, scene, sceneKey, onEvent, user } = useSim();
  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState('••••••••');
  const [support, setSupport] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<Err>(null);
  const [codeMsg, setCodeMsg] = useState<{ kind: 'success' | 'danger'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const ur = lang === 'ur';

  useEffect(() => {
    const s = scene as { support?: boolean; error?: 'invalid' | 'throttled' };
    setSupport(!!s.support);
    setError(s.error ?? null);
    setCode(''); setCodeMsg(null); setBusy(false); setDone(false);
    setUsername(user.username); setPassword('••••••••');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (busy || done) return;
    setError(null); setBusy(true);
    onEvent?.('login.submit');
    window.setTimeout(() => { setBusy(false); setDone(true); }, 700);
  }
  function useCode(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) { setCodeMsg({ kind: 'danger', text: ur ? '6 ہندسوں کا کوڈ درج کریں۔' : 'Enter the 6-digit code.' }); return; }
    setCodeMsg({ kind: 'success', text: ur ? 'کوڈ قبول ہو گیا — سپورٹ سیشن 30 منٹ کے لیے کھل گیا۔' : 'Code accepted — support session open for 30 minutes.' });
    onEvent?.('login.support-code');
  }

  return (
    <div className="s-center">
      <div className="s-auth-card" data-spot="login.card">
        <div className="s-row" style={{ gap: 12, marginBottom: 16 }}>
          <div className="s-brand-mark" style={{ background: BUSINESS.color, color: '#fff' }}>{BUSINESS.name[0]}</div>
          <div>
            <h1 style={{ marginBottom: 0 }}>{BUSINESS.name}</h1>
            <div className="s-muted" style={{ fontSize: 11.5 }}>Yarstack Ledger · {ur ? 'آف لائن محفوظ' : 'Offline-ready'}</div>
          </div>
        </div>
        <div className="sub">{ur ? 'رجسٹر کھولنے کے لیے اپنی عملے کی معلومات درج کریں۔' : 'Enter your staff credentials to open the register.'}</div>

        <form onSubmit={signIn}>
          <label>{ur ? 'صارف نام' : 'Username'}</label>
          <input type="text" className="latin" data-spot="login.username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          <label>{ur ? 'پاس ورڈ' : 'Password'}</label>
          <input type="password" className="latin" data-spot="login.password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />

          {error === 'invalid' && <div className="s-alert danger" style={{ marginTop: 10 }} role="alert">{ur ? 'صارف نام یا پاس ورڈ غلط ہے۔' : 'Invalid username or password.'}</div>}
          {error === 'throttled' && <div className="s-alert danger" style={{ marginTop: 10 }} role="alert">{ur ? 'بہت زیادہ ناکام کوششیں۔ 15 منٹ انتظار کریں یا ایڈمن سے پاس ورڈ ری سیٹ کروائیں۔' : 'Too many failed attempts. Wait 15 minutes and try again, or ask an admin to reset your password.'}</div>}
          {done && <div className="s-alert success" style={{ marginTop: 10 }} role="status"><Ic.check /> {ur ? 'لاگ ان ہو گیا — ڈیش بورڈ کھل رہا ہے…' : 'Signed in — opening dashboard…'}</div>}

          <button type="submit" className="s-btn primary lg" data-spot="login.submit" style={{ width: '100%', marginTop: 14 }} disabled={busy}>
            {busy ? <><span className="s-spin" /> {ur ? 'چیک ہو رہا ہے…' : 'Signing in…'}</> : (ur ? 'لاگ ان' : 'Sign in')}
          </button>
        </form>

        <div style={{ marginTop: 14, textAlign: 'center' }}>
          <a href="#" data-spot="login.support-link" style={{ fontSize: 12, color: 'var(--s-primary)', fontWeight: 600, textDecoration: 'none' }}
             onClick={(e) => { e.preventDefault(); setSupport((v) => !v); }}>
            {ur ? 'لاگ ان میں مسئلہ؟ سپورٹ سے مدد لیں' : 'Trouble signing in? Get help from support'}
          </a>
        </div>

        {support && (
          <form onSubmit={useCode} data-spot="login.support-code" style={{ marginTop: 10, padding: 12, background: '#fdfaf6', border: '1px solid var(--s-border)', borderRadius: 8 }}>
            <label>{ur ? 'سپورٹ کوڈ' : 'Support code'}</label>
            <div className="s-help" style={{ marginTop: 0, marginBottom: 6 }}>{ur ? 'اپنی POS سپورٹ لائن پر کال کریں -- وہ آپ کو ایک بار کا کوڈ بتائیں گے۔ انٹرنیٹ درکار ہے۔' : 'Call your POS support line -- they will read you a one-time code. Needs internet.'}</div>
            <div className="s-row">
              <input type="text" className="latin num" inputMode="numeric" maxLength={6} placeholder={ur ? '6 ہندسوں کا کوڈ' : '6-digit code'} value={code}
                     onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} style={{ letterSpacing: '.2em', fontWeight: 700 }} />
              <button type="submit" className="s-btn">{ur ? 'کوڈ استعمال کریں' : 'Use code'}</button>
            </div>
            {codeMsg && <div className={`s-alert ${codeMsg.kind}`} style={{ marginTop: 8 }}>{codeMsg.text}</div>}
          </form>
        )}

        <div className="s-agency" style={{ marginTop: 20, marginBottom: 0 }}>
          <Ic.shield /> <span>{ur ? 'ڈیٹا صرف اسی کمپیوٹر پر رہتا ہے' : 'Your data stays on this computer'} · <b className="latin">v2.4.1</b></span>
        </div>
      </div>
    </div>
  );
}
