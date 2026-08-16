'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';
import { SimShell } from '../SimShell';
import { CASHUPS } from '@/lib/demoData';

const CASH_SALES_TODAY = 41600;
const CASH_EXPENSES_TODAY = 15050;
const TODAY = '2026-08-16';
type Row = { date: string; opening: number; expected: number; counted: number };
const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

export function CashupScreen() {
  const { lang, money, scene, sceneKey, onEvent } = useSim();
  const [opening, setOpening] = useState<number | ''>(0);
  const [counted, setCounted] = useState<number | ''>('');
  const [note, setNote] = useState('');
  const [history, setHistory] = useState<Row[]>(() => CASHUPS.map((c) => ({ ...c })));
  const [saved, setSaved] = useState<null | { diff: number }>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const s = scene as { opening?: number; counted?: number; saved?: boolean };
    const op = s.opening ?? 0;
    setOpening(op); setCounted(s.counted ?? ''); setNote(''); setError('');
    setHistory(CASHUPS.map((c) => ({ ...c })));
    if (s.saved) {
      const exp = op + CASH_SALES_TODAY - CASH_EXPENSES_TODAY; const ct = s.counted ?? exp;
      setSaved({ diff: ct - exp }); setHistory([{ date: TODAY, opening: op, expected: exp, counted: ct }, ...CASHUPS]);
    } else setSaved(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const expected = (Number(opening) || 0) + CASH_SALES_TODAY - CASH_EXPENSES_TODAY;

  function save() {
    if (saved || history.some((h) => h.date === TODAY)) { setError(lang === 'ur' ? 'آج کی گنتی پہلے ہی محفوظ ہو چکی ہے۔' : "You've already saved a count for today."); return; }
    const op = Number(opening) || 0; const ct = Number(counted) || 0;
    const diff = ct - expected;
    setSaved({ diff }); setError('');
    setHistory((h) => [{ date: TODAY, opening: op, expected, counted: ct }, ...h]);
    onEvent?.('cash.save');
  }

  const resultKind = saved ? (Math.abs(saved.diff) < 1 ? 'success' : saved.diff > 0 ? 'info' : 'warn') : '';
  const resultText = saved
    ? Math.abs(saved.diff) < 1
      ? (lang === 'ur' ? 'محفوظ ہو گیا۔ آپ کا کیش بالکل برابر ہے -- شاباش۔' : 'Saved. Your cash matches exactly -- nice.')
      : saved.diff > 0
        ? (lang === 'ur' ? `محفوظ ہو گیا۔ آپ کے پاس توقع سے ${money(saved.diff)} زیادہ کیش ہے۔` : `Saved. You have ${money(saved.diff)} more cash than expected.`)
        : (lang === 'ur' ? `محفوظ ہو گیا۔ آپ کی فروخت کے حساب سے ${money(-saved.diff)} کم ہیں۔` : `Saved. You're missing ${money(-saved.diff)} compared to what your sales say you should have.`)
    : '';

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-card" style={{ maxWidth: 520, padding: 18, marginBottom: 20 }}>
          <h3 style={{ fontSize: 14 }}>{lang === 'ur' ? 'آج کا کیش گنیں' : "Count today's cash"}</h3>
          <p className="s-help" style={{ marginBottom: 12 }}>{lang === 'ur' ? 'دن کے آخر میں یہ کریں تاکہ پتہ چلے کہ دراز میں موجود کیش آپ کی فروخت کے حساب سے برابر ہے یا نہیں۔' : 'Do this at the end of the day to make sure the cash in your drawer matches what your sales say it should be.'}</p>

          <div data-spot="cash.opening">
            <label>{lang === 'ur' ? 'دن کی شروعات میں دراز میں کتنا کیش تھا' : 'Cash you started the day with'}</label>
            <input type="number" min={0} value={opening} className="num" onChange={(e) => setOpening(e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
          <div className="s-help" data-spot="cash.preview" style={{ margin: '12px 0', fontSize: 12.5, lineHeight: 1.7 }}>
            {lang === 'ur' ? 'آج کی نقد فروخت' : 'Cash sales today'}: <b className="num" style={{ color: 'var(--s-text)' }}>{money(CASH_SALES_TODAY)}</b> · {lang === 'ur' ? 'آج نقد اخراجات' : 'Cash spent on expenses today'}: <b className="num" style={{ color: 'var(--s-text)' }}>{money(CASH_EXPENSES_TODAY)}</b><br />
            {lang === 'ur' ? <>آپ کی دراز میں تقریباً <b className="num" style={{ color: 'var(--s-text)' }}>{money(expected)}</b> ہونے چاہییں۔</> : <>Your drawer should have about <b className="num" style={{ color: 'var(--s-text)' }}>{money(expected)}</b> in it.</>}
          </div>

          <div data-spot="cash.counted">
            <label>{lang === 'ur' ? 'اب دراز کا کیش گن کر یہاں لکھیں' : 'Count the cash in your drawer now and enter it here'}</label>
            <input type="number" min={0} value={counted} placeholder="0" className="num" onChange={(e) => setCounted(e.target.value === '' ? '' : Number(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} />
          </div>
          <div data-spot="cash.note">
            <label>{lang === 'ur' ? 'نوٹ (اختیاری)' : 'Note (optional)'}</label>
            <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={lang === 'ur' ? 'مثلاً: گاہک کو زیادہ بقایا دے دیا' : 'e.g. gave extra change to a customer'} />
          </div>
          {error && <div className="s-alert danger" style={{ marginTop: 10 }}>{error}</div>}
          <div data-spot="cash.result" style={{ marginTop: 10, minHeight: saved ? undefined : 0 }}>
            {saved && <div className={`s-alert ${resultKind}`} role="status">{resultText}</div>}
          </div>
          <button className="s-btn primary lg" data-spot="cash.save" style={{ marginTop: 12 }} onClick={save}>{lang === 'ur' ? 'آج کی گنتی محفوظ کریں' : "Save today's count"}</button>
        </div>

        <h3 style={{ fontSize: 14, marginBottom: 8 }}>{lang === 'ur' ? 'پچھلی گنتیاں' : 'Past counts'}</h3>
        <div className="s-card" data-spot="cash.history">
          <table>
            <thead><tr><th>{lang === 'ur' ? 'تاریخ' : 'Date'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'شروع میں' : 'Started with'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'ہونا چاہیے تھا' : 'Should have'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'اصل گنتی' : 'Actually counted'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'نتیجہ' : 'Result'}</th></tr></thead>
            <tbody>
              {history.map((c) => {
                const diff = c.counted - c.expected; const match = Math.abs(diff) < 1;
                const label = match ? (lang === 'ur' ? 'برابر' : 'Matched') : diff > 0 ? (lang === 'ur' ? `${money(diff)} زیادہ` : `${money(diff)} extra`) : (lang === 'ur' ? `${money(-diff)} کم` : `${money(-diff)} missing`);
                return (
                  <tr key={c.date}>
                    <td className="num">{fmtDate(c.date)}</td>
                    <td className="num" style={{ textAlign: 'end' }}>{money(c.opening)}</td>
                    <td className="num" style={{ textAlign: 'end' }}>{money(c.expected)}</td>
                    <td className="num" style={{ textAlign: 'end' }}>{money(c.counted)}</td>
                    <td style={{ textAlign: 'end' }}><span className={`s-badge num ${match ? 'success' : diff > 0 ? 'warn' : 'danger'}`}>{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!history.length && <div className="s-empty">{lang === 'ur' ? 'ابھی کوئی گنتی محفوظ نہیں۔' : 'No cash counts saved yet.'}</div>}
        </div>
      </div>
    </SimShell>
  );
}
