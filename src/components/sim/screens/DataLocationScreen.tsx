'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';
import { Ic } from '../icons';

const SUGGESTED = 'C:\\Users\\Ahmed\\Documents\\Yarstack Ledger';

export function DataLocationScreen() {
  const { lang, sceneKey, onEvent } = useSim();
  const [path, setPath] = useState(SUGGESTED);
  const [stage, setStage] = useState<'idle' | 'working' | 'done'>('idle');
  const ur = lang === 'ur';

  useEffect(() => { setPath(SUGGESTED); setStage('idle'); }, [sceneKey]);
  useEffect(() => {
    if (stage !== 'working') return;
    const id = window.setTimeout(() => setStage('done'), 1200);
    return () => window.clearTimeout(id);
  }, [stage]);

  return (
    <div className="s-center">
      <div className="s-auth-card wide" data-spot="dl.card">
        <div className="s-row" style={{ gap: 12, marginBottom: 6 }}>
          <span style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--s-accent-soft)', color: 'var(--s-primary)', display: 'grid', placeItems: 'center' }}><Ic.folder width={20} height={20} /></span>
          <h1 style={{ marginBottom: 0 }}>{ur ? 'آپ کا ڈیٹا کہاں محفوظ ہو؟' : 'Where should your data be saved?'}</h1>
        </div>
        <p className="sub">{ur ? 'فروخت، انوینٹری، گاہک، رسیدیں — سب کچھ ایک ایسے فولڈر میں رہتا ہے جو آپ چنتے ہیں۔ کوئی ایسی جگہ چنیں جو ڈھونڈنے اور بیک اپ لینے میں آسان ہو، جیسے ڈیسک ٹاپ یا کوئی بیرونی ڈرائیو۔' : 'Sales, inventory, customers, receipts — everything lives in one folder you choose. Pick somewhere easy to find and back up, like your Desktop or an external drive.'}</p>

        <label style={{ marginTop: 0 }}>{ur ? 'فولڈر' : 'Folder'}</label>
        <div className="s-row">
          <input type="text" className="latin" dir="ltr" data-spot="dl.path" value={path} onChange={(e) => setPath(e.target.value)} disabled={stage !== 'idle'} />
          <button className="s-btn" data-spot="dl.browse" style={{ flex: '0 0 auto' }} disabled={stage !== 'idle'} onClick={() => setPath('E:\\Yarstack Ledger Data')}>{ur ? 'براؤز…' : 'Browse...'}</button>
        </div>
        <p className="s-help">{ur ? 'یہ صرف ایک تجویز ہے — کوئی بھی فولڈر چن لیں، USB یا نیٹ ورک ڈرائیو بھی۔' : 'This is just a suggestion -- change it to any folder you like, including a USB or network drive.'}</p>

        {stage === 'working' && (
          <div className="s-alert info" style={{ marginTop: 14 }} role="status">
            <span className="s-row" style={{ gap: 8 }}>
              <span className="s-spin" />
              {ur ? 'آپ کا ڈیٹا فولڈر تیار ہو رہا ہے…' : 'Preparing your data folder…'}
            </span>
          </div>
        )}
        {stage === 'done' && (
          <div className="s-alert success" style={{ marginTop: 14 }} role="status">
            <b>{ur ? 'ہو گیا۔' : 'Done.'}</b> {ur ? 'آپ کا ڈیٹا اب یہاں رہے گا:' : 'Your data will now live at'} <span className="latin" dir="ltr">{path}</span>{ur ? '۔ آگے: ایکٹیویشن۔' : '. Next: activation.'}
          </div>
        )}

        <button className="s-btn primary lg" data-spot="dl.use" style={{ marginTop: 16, width: '100%' }} disabled={stage !== 'idle' || !path.trim()} onClick={() => { setStage('working'); onEvent?.('dl.use'); }}>
          {stage === 'working' ? (ur ? 'سیٹ اپ ہو رہا ہے…' : 'Setting up...') : (ur ? 'یہ فولڈر استعمال کریں' : 'Use this folder')}
        </button>
        <p className="s-help" style={{ marginTop: 10, textAlign: 'center' }}>{ur ? 'بعد میں Settings ← Data folder سے کبھی بھی بدل سکتے ہیں۔' : 'You can move it later any time from Settings → Data folder.'}</p>
      </div>
    </div>
  );
}
