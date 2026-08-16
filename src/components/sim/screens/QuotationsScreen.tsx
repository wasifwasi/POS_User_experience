'use client';
import { useEffect, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { ITEMS, CUSTOMERS, QUOTES } from '@/lib/demoData';
import type { L } from '@/lib/i18n';

type Status = 'draft' | 'sent' | 'converted' | 'expired' | 'cancelled';
type QLine = { item: L; qty: number; price: number; unit?: string };
type Quote = { id: number; no: string; customer: string; date: string; validUntil: string; status: Status; total: number; note: L; lines: QLine[] };
type Modal = null | { kind: 'new' } | { kind: 'view'; id: number } | { kind: 'convert'; id: number };
type Method = 'cash' | 'card' | 'bank_transfer' | 'other';

const STATUS_BADGE: Record<Status, string> = { draft: '', sent: 'warn', converted: 'success', expired: 'danger', cancelled: 'danger' };
const STATUS_LABEL: Record<Status, L> = {
  draft: L2('draft', 'ڈرافٹ'), sent: L2('sent', 'بھیجی گئی'), converted: L2('converted', 'فروخت بنی'), expired: L2('expired', 'میعاد ختم'), cancelled: L2('cancelled', 'منسوخ'),
};
const METHOD_LABEL: Record<Method, L> = { cash: L2('Cash', 'نقد'), card: L2('Card', 'کارڈ'), bank_transfer: L2('Bank transfer', 'بینک ٹرانسفر'), other: L2('Other', 'دیگر') };

const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

let seq = 3;

export function QuotationsScreen() {
  const { lang, t, money, scene, sceneKey, onEvent } = useSim();
  const [quotes, setQuotes] = useState<Quote[]>(() => QUOTES.map((q) => ({ ...q })));
  const [modal, setModal] = useState<Modal>(null);
  const [flash, setFlash] = useState<{ kind: 'success' | 'info'; msg: string } | null>(null);
  // new-quote form
  const [nCustomer, setNCustomer] = useState<number>(0);
  const [nValid, setNValid] = useState('');
  const [nLines, setNLines] = useState<QLine[]>([]);
  const [nDiscount, setNDiscount] = useState<number | ''>('');
  const [nNote, setNNote] = useState('');
  const [nError, setNError] = useState('');
  // convert form
  const [cAmount, setCAmount] = useState<number>(0);
  const [cMethod, setCMethod] = useState<Method>('cash');

  useEffect(() => {
    const s = scene as { modal?: 'new' | 'view' | 'convert'; id?: number };
    setQuotes(QUOTES.map((q) => ({ ...q })));
    setFlash(null); setNCustomer(0); setNValid(''); setNLines([]); setNDiscount(''); setNNote(''); setNError('');
    const id = s.id ?? 1;
    if (s.modal === 'new') setModal({ kind: 'new' });
    else if (s.modal === 'view') setModal({ kind: 'view', id });
    else if (s.modal === 'convert') { const q = QUOTES.find((x) => x.id === id) ?? QUOTES[0]; setCAmount(q.total); setCMethod('cash'); setModal({ kind: 'convert', id: q.id }); }
    else setModal(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const say = (msg: string, kind: 'success' | 'info' = 'success') => { setFlash({ kind, msg }); window.setTimeout(() => setFlash(null), 4000); };
  const linesTotal = nLines.reduce((a, l) => a + l.qty * l.price, 0);
  const nTotal = Math.max(0, linesTotal - (Number(nDiscount) || 0));
  const quotable = ITEMS.filter((i) => !i.trackSerials);

  function openConvert(q: Quote) { setCAmount(q.total); setCMethod('cash'); setModal({ kind: 'convert', id: q.id }); }
  function addLine(itemId: number) {
    const it = ITEMS.find((i) => i.id === itemId); if (!it) return;
    setNLines((ls) => { const ex = ls.find((l) => l.item === it.name); if (ex) return ls.map((l) => (l === ex ? { ...l, qty: l.qty + 1 } : l)); return [...ls, { item: it.name, qty: 1, price: it.price, unit: it.unit }]; });
  }
  function saveQuote() {
    if (!nLines.length) { setNError(lang === 'ur' ? 'پہلے کم از کم ایک آئٹم شامل کریں۔' : 'Add at least one item first.'); return; }
    seq += 1;
    const cust = nCustomer ? CUSTOMERS.find((c) => c.id === nCustomer)!.name : 'Walk-in';
    const q: Quote = { id: 100 + seq, no: `QUO-20260816-${String(seq).padStart(4, '0')}`, customer: cust, date: '2026-08-16', validUntil: nValid, status: 'draft', total: nTotal, note: L2(nNote, nNote), lines: nLines };
    setQuotes((qs) => [q, ...qs]); setModal(null); onEvent?.('quo.save');
    say(lang === 'ur' ? `کوٹیشن ${q.no} محفوظ ہو گئی۔` : `Quotation ${q.no} saved.`);
  }
  function setStatus(id: number, status: Status) { setQuotes((qs) => qs.map((q) => (q.id === id ? { ...q, status } : q))); }
  function confirmConvert(q: Quote) {
    const amount = Math.max(0, Number(cAmount) || 0);
    const shortfall = Math.max(0, q.total - amount);
    const walkIn = q.customer === 'Walk-in';
    if (shortfall > 0 && walkIn) return; // button is disabled anyway
    setStatus(q.id, 'converted'); setModal(null); onEvent?.('quo.convert');
    const inv = 'INV-20260816-0009';
    say(lang === 'ur'
      ? `فروخت ${inv} بن گئی۔${shortfall ? ` ${money(shortfall)} ${q.customer} کے کھاتے میں ادھار لکھ دیا گیا۔` : ''}`
      : `Converted to sale ${inv}.${shortfall ? ` ${money(shortfall)} added to ${q.customer}'s account.` : ''}`);
  }

  const view = modal?.kind === 'view' ? quotes.find((q) => q.id === modal.id) : undefined;
  const conv = modal?.kind === 'convert' ? quotes.find((q) => q.id === modal.id) : undefined;
  const firstConvertId = quotes.find((q) => q.status === 'draft' || q.status === 'sent')?.id;

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <div className="grow" />
          <button className="s-btn primary" data-spot="quo.new" onClick={() => { setNCustomer(0); setNValid(''); setNLines([]); setNDiscount(''); setNNote(''); setNError(''); setModal({ kind: 'new' }); }}>+ {lang === 'ur' ? 'نئی کوٹیشن' : 'New quotation'}</button>
        </div>
        {flash && <div className={`s-alert ${flash.kind}`} role="status" style={{ marginBottom: 12 }}>{flash.msg}</div>}
        <div className="s-card" data-spot="quo.table">
          <table>
            <thead><tr><th>{lang === 'ur' ? 'کوٹ نمبر' : 'Quote #'}</th><th>{lang === 'ur' ? 'گاہک' : 'Customer'}</th><th>{lang === 'ur' ? 'تاریخ' : 'Date'}</th><th>{lang === 'ur' ? 'حالت' : 'Status'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'کل' : 'Total'}</th><th /></tr></thead>
            <tbody>
              {quotes.map((q) => {
                const canConvert = q.status === 'draft' || q.status === 'sent';
                const spot = q.id === firstConvertId ? 'quo.convert' : undefined;
                return (
                  <tr key={q.id}>
                    <td><a href="#" className="latin" style={{ color: 'var(--s-primary)', fontWeight: 600, textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); setModal({ kind: 'view', id: q.id }); }}>{q.no}</a></td>
                    <td>{q.customer === 'Walk-in' ? (lang === 'ur' ? 'واک اِن' : 'Walk-in') : q.customer}</td>
                    <td className="num">{fmtDate(q.date)}</td>
                    <td><span className={`s-badge ${STATUS_BADGE[q.status]}`}>{t(STATUS_LABEL[q.status])}</span></td>
                    <td className="s-money num" style={{ textAlign: 'end' }}>{money(q.total)}</td>
                    <td style={{ textAlign: 'end' }}>{canConvert && <button className="s-btn primary sm" data-spot={spot} onClick={() => openConvert(q)}>{lang === 'ur' ? 'فروخت میں بدلیں' : 'Convert to sale'}</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!quotes.length && <div className="s-empty">{lang === 'ur' ? 'ابھی کوئی کوٹیشن نہیں۔' : 'No quotations yet.'}</div>}
        </div>
      </div>

      {/* ── New quotation ── */}
      {modal?.kind === 'new' && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="quo.modal">
          <div className="s-modal-h"><h2>{lang === 'ur' ? 'نئی کوٹیشن' : 'New quotation'}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <div className="s-form-2">
              <div>
                <label>{lang === 'ur' ? 'گاہک' : 'Customer'}</label>
                <select value={nCustomer} onChange={(e) => setNCustomer(Number(e.target.value))}>
                  <option value={0}>{lang === 'ur' ? 'واک اِن گاہک' : 'Walk-in Customer'}</option>
                  {CUSTOMERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label>{lang === 'ur' ? 'میعاد تک' : 'Valid until'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>-- {lang === 'ur' ? 'اختیاری' : 'optional'}</span></label>
                <input type="date" value={nValid} onChange={(e) => setNValid(e.target.value)} className="num" />
              </div>
            </div>
            <label>{lang === 'ur' ? 'آئٹم شامل کریں' : 'Add item'}</label>
            <select value="" onChange={(e) => addLine(Number(e.target.value))}>
              <option value="">-- {lang === 'ur' ? 'آئٹم چنیں' : 'select item'} --</option>
              {quotable.map((i) => <option key={i.id} value={i.id}>{t(i.name)} ({money(i.price)})</option>)}
            </select>
            <div className="s-help">{lang === 'ur' ? 'سیریل/IMEI والے آئٹم (موبائل) کوٹ نہیں ہو سکتے -- انہیں براہِ راست فروخت میں شامل کریں۔' : "Serial/IMEI-tracked items (mobiles) can't be quoted -- add them directly in a sale instead."}</div>
            <table style={{ margin: '10px 0' }} data-spot="quo.modal.lines">
              <thead><tr><th>{lang === 'ur' ? 'آئٹم' : 'Item'}</th><th>{lang === 'ur' ? 'تعداد' : 'Qty'}</th><th>{lang === 'ur' ? 'قیمت' : 'Price'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'کل' : 'Total'}</th><th /></tr></thead>
              <tbody>
                {!nLines.length && <tr><td colSpan={5} className="s-muted">{lang === 'ur' ? 'ابھی کوئی آئٹم شامل نہیں۔' : 'No items added yet.'}</td></tr>}
                {nLines.map((l, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{t(l.item)}</td>
                    <td><span className="s-row" style={{ gap: 4 }}><input type="number" min={0.01} step={0.01} value={l.qty} className="num" style={{ width: 62, padding: '3px 5px', textAlign: 'end' }} onChange={(e) => setNLines((ls) => ls.map((x, j) => (j === idx ? { ...x, qty: Math.max(0.01, Number(e.target.value) || 1) } : x)))} /><small className="s-muted">{l.unit || 'pcs'}</small></span></td>
                    <td><input type="number" min={0} value={l.price} className="num" style={{ width: 84, padding: '3px 5px', textAlign: 'end' }} onChange={(e) => setNLines((ls) => ls.map((x, j) => (j === idx ? { ...x, price: Math.max(0, Number(e.target.value) || 0) } : x)))} /></td>
                    <td className="s-money num" style={{ textAlign: 'end' }}>{money(l.qty * l.price)}</td>
                    <td><button className="s-x" style={{ color: 'var(--s-danger)' }} onClick={() => setNLines((ls) => ls.filter((_, j) => j !== idx))}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="s-form-2">
              <div data-spot="quo.modal.discount">
                <label>{lang === 'ur' ? 'کل پر رعایت' : 'Discount on total'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>-- {lang === 'ur' ? 'اختیاری' : 'optional'}</span></label>
                <input type="number" min={0} value={nDiscount} placeholder="0" className="num" onChange={(e) => setNDiscount(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
              </div>
              <div data-spot="quo.modal.note">
                <label>{lang === 'ur' ? 'نوٹ' : 'Note'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>-- {lang === 'ur' ? 'اختیاری، گاہک کو دکھایا جائے گا' : 'optional, shown to the customer'}</span></label>
                <textarea rows={2} value={nNote} onChange={(e) => setNNote(e.target.value)} placeholder={lang === 'ur' ? 'مثلاً: قیمتیں 2 ہفتے تک' : 'e.g. Prices valid 2 weeks'} />
              </div>
            </div>
            <p style={{ marginTop: 12, fontSize: 15 }}><b>{lang === 'ur' ? 'کل' : 'Total'}: <span className="num">{money(nTotal)}</span></b>{Number(nDiscount) > 0 && <span className="s-help num" style={{ display: 'inline', marginInlineStart: 6 }}>({money(linesTotal)} − {money(Number(nDiscount))} {lang === 'ur' ? 'رعایت' : 'discount'})</span>}</p>
            {nError && <div className="s-alert danger" style={{ marginTop: 8 }}>{nError}</div>}
          </div>
          <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={saveQuote}>{lang === 'ur' ? 'کوٹیشن محفوظ کریں' : 'Save quotation'}</button></div>
        </div></div>
      )}

      {/* ── View quotation ── */}
      {view && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="quo.view">
          <div className="s-modal-h"><h2><span className="latin">{view.no}</span> <span className={`s-badge ${STATUS_BADGE[view.status]}`} style={{ marginInlineStart: 6 }}>{t(STATUS_LABEL[view.status])}</span></h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <div className="s-muted" style={{ fontSize: 12 }}>{view.customer === 'Walk-in' ? (lang === 'ur' ? 'واک اِن گاہک' : 'Walk-in Customer') : view.customer}{view.validUntil && <> · {lang === 'ur' ? 'میعاد تک' : 'Valid until'} <span className="num">{fmtDate(view.validUntil)}</span></>}</div>
            {t(view.note) && <p style={{ margin: '8px 0', padding: '8px 10px', background: '#fdfaf6', borderRadius: 6 }}>{t(view.note)}</p>}
            <table style={{ margin: '10px 0' }}>
              <thead><tr><th>{lang === 'ur' ? 'آئٹم' : 'Item'}</th><th>{lang === 'ur' ? 'تعداد' : 'Qty'}</th><th>{lang === 'ur' ? 'قیمت' : 'Price'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'کل' : 'Total'}</th></tr></thead>
              <tbody>{view.lines.map((l, i) => <tr key={i}><td>{t(l.item)}</td><td className="num">{l.qty} <small className="s-muted">{l.unit || 'pcs'}</small></td><td className="num">{money(l.price)}</td><td className="s-money num" style={{ textAlign: 'end' }}>{money(l.qty * l.price)}</td></tr>)}</tbody>
            </table>
            <p style={{ fontSize: 15 }}><b>{lang === 'ur' ? 'کل' : 'Total'}: <span className="num">{money(view.total)}</span></b></p>
          </div>
          <div className="s-modal-f" style={{ justifyContent: 'flex-start' }}>
            {view.status === 'draft' && <button className="s-btn" data-spot="quo.view.sent" onClick={() => { setStatus(view.id, 'sent'); setModal(null); say(lang === 'ur' ? `${view.no} بھیجی گئی کے طور پر نشان زد۔` : `${view.no} marked as sent.`); }}>{lang === 'ur' ? 'بھیجی گئی نشان لگائیں' : 'Mark as sent'}</button>}
            <button className="s-btn" data-spot="quo.view.pdf" onClick={() => say(lang === 'ur' ? `${view.no}.pdf ڈاؤن لوڈ ہو گئی۔` : `${view.no}.pdf downloaded.`, 'info')}>{lang === 'ur' ? 'PDF ڈاؤن لوڈ' : 'Download PDF'}</button>
            {(view.status === 'draft' || view.status === 'sent') && <button className="s-btn" style={{ color: 'var(--s-danger)' }} onClick={() => { if (window.confirm(lang === 'ur' ? 'یہ کوٹیشن منسوخ کریں؟ یہ واپس نہیں ہو سکتا۔' : 'Cancel this quotation? This cannot be undone.')) { setStatus(view.id, 'cancelled'); setModal(null); } }}>{lang === 'ur' ? 'کوٹیشن منسوخ کریں' : 'Cancel quotation'}</button>}
            <div style={{ flex: 1 }} />
            <button className="s-btn primary" onClick={() => setModal(null)}>{lang === 'ur' ? 'بند کریں' : 'Close'}</button>
          </div>
        </div></div>
      )}

      {/* ── Convert to sale ── */}
      {conv && (() => {
        const walkIn = conv.customer === 'Walk-in';
        const cust = CUSTOMERS.find((c) => c.name === conv.customer);
        const shortfall = Math.max(0, conv.total - (Number(cAmount) || 0));
        const overLimit = !!cust && shortfall > 0 && cust.owes + shortfall > cust.creditLimit;
        return (
          <div className="s-modal-bg"><div className="s-modal narrow" data-spot="quo.convert-modal">
            <div className="s-modal-h"><h2>{lang === 'ur' ? <><span className="latin">{conv.no}</span> کو فروخت میں بدلیں</> : <>Convert <span className="latin">{conv.no}</span> to a sale</>}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
            <div className="s-modal-b">
              <div className="s-help" style={{ marginBottom: 8, fontSize: 12.5 }}>{lang === 'ur' ? 'کل' : 'Total'}: <b className="num">{money(conv.total)}</b> -- {walkIn ? (lang === 'ur' ? 'واک اِن گاہک' : 'Walk-in Customer') : conv.customer}</div>
              <div data-spot="quo.convert.amount">
                <label>{lang === 'ur' ? 'ابھی وصول شدہ رقم' : 'Amount received now'}</label>
                <input type="number" min={0} value={cAmount} className="num" onChange={(e) => setCAmount(Number(e.target.value))} />
              </div>
              <div data-spot="quo.convert.method">
                <label>{lang === 'ur' ? 'ادائیگی کا طریقہ' : 'Payment method'}</label>
                <select value={cMethod} onChange={(e) => setCMethod(e.target.value as Method)}>
                  {(Object.keys(METHOD_LABEL) as Method[]).map((m) => <option key={m} value={m}>{t(METHOD_LABEL[m])}</option>)}
                </select>
              </div>
              {walkIn && <div className="s-help" style={{ marginTop: 8 }}>{lang === 'ur' ? 'واک اِن کوٹ کی پوری رقم یہیں ادا کرنی ہوگی -- باقی رقم لکھنے کے لیے کوئی کھاتہ نہیں۔' : "Walk-in quotes must be paid in full here -- there's no account to put a shortfall on."}</div>}
              {shortfall > 0 && walkIn && <div className="s-alert danger" style={{ marginTop: 10 }}>{lang === 'ur' ? 'ادھار کے لیے اس کوٹ پر اصل گاہک (واک اِن نہیں) ہونا چاہیے۔' : 'This quote needs a real customer selected (not Walk-in) before it can go on credit.'}</div>}
              {shortfall > 0 && !walkIn && cust && (
                <div className={`s-alert ${overLimit ? 'danger' : 'warn'}`} style={{ marginTop: 10 }}>
                  <b className="num">{money(shortfall)}</b> {lang === 'ur' ? `${cust.name} کے کھاتے میں ادھار لکھا جائے گا۔` : `will be added to ${cust.name}'s account.`}<br />
                  <small>{lang === 'ur' ? `فی الحال ${money(cust.owes)} واجب، حد ${money(cust.creditLimit)}` : `Currently owes ${money(cust.owes)} of ${money(cust.creditLimit)} limit`}{overLimit && (lang === 'ur' ? ' — حد سے تجاوز!' : ' — over limit!')}</small>
                </div>)}
            </div>
            <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" disabled={shortfall > 0 && (walkIn || overLimit)} onClick={() => confirmConvert(conv)}>{lang === 'ur' ? 'فروخت بنائیں' : 'Convert'}</button></div>
          </div></div>
        );
      })()}
    </SimShell>
  );
}
