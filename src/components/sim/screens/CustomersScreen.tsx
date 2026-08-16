'use client';
import { useEffect, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { CUSTOMERS, SALES, type Customer } from '@/lib/demoData';
import type { L } from '@/lib/i18n';

type Modal = null | { kind: 'add' } | { kind: 'edit'; id: number } | { kind: 'history'; id: number };
type LedgerType = 'credit_sale' | 'payment' | 'adjustment';
type LedgerRow = { date: string; type: LedgerType; invoice?: string; note?: L; amount: number };
type Form = { name: string; phone: string; email: string; address: string; creditLimit: number | '' };

const LEDGER_LABEL: Record<LedgerType, L> = { credit_sale: L2('Sale on credit', 'ادھار فروخت'), payment: L2('Payment received', 'وصولی'), adjustment: L2('Adjustment', 'ایڈجسٹمنٹ') };
const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const emptyForm: Form = { name: '', phone: '', email: '', address: '', creditLimit: 0 };

/** Plausible ledger per customer, anchored to SALES where possible. */
function seedLedger(c: Customer): LedgerRow[] {
  switch (c.id) {
    case 1: return [ // Usman Traders — owes 18,500
      { date: '2026-08-16', type: 'credit_sale', invoice: 'INV-20260816-0001', amount: 2500 },
      { date: '2026-08-12', type: 'payment', note: L2('Cash', 'نقد'), amount: -10000 },
      { date: '2026-08-09', type: 'credit_sale', invoice: 'INV-20260809-0006', amount: 14000 },
      { date: '2026-08-03', type: 'credit_sale', invoice: 'INV-20260803-0002', amount: 12000 },
    ];
    case 2: return [ // Fatima Noor — owes 0
      { date: '2026-08-11', type: 'payment', note: L2('Bank transfer ref 4471', 'بینک ٹرانسفر ریف 4471'), amount: -7500 },
      { date: '2026-08-05', type: 'credit_sale', invoice: 'INV-20260805-0004', amount: 7500 },
    ];
    case 3: return [ // Hamza Ali — owes 26,200 (over 25,000 limit)
      { date: '2026-08-14', type: 'credit_sale', invoice: 'INV-20260814-0009', amount: 9200 },
      { date: '2026-08-08', type: 'adjustment', note: L2('Correcting a data-entry error', 'اندراج کی غلطی درست کی'), amount: -800 },
      { date: '2026-08-06', type: 'credit_sale', invoice: 'INV-20260806-0003', amount: 17800 },
    ];
    default: return [ // Zainab Boutique — owes 4,200
      { date: '2026-08-13', type: 'credit_sale', invoice: 'INV-20260813-0005', amount: 4200 },
      { date: '2026-08-07', type: 'payment', note: L2('Cash', 'نقد'), amount: -20000 },
      { date: '2026-08-01', type: 'credit_sale', invoice: 'INV-20260801-0001', amount: 20000 },
    ];
  }
}
function seedPurchases(c: Customer) {
  const mine = SALES.filter((s) => s.customer === c.name).map((s) => ({ invoice: s.invoice, date: s.date, status: s.status, total: s.total }));
  const extra: Record<number, { invoice: string; date: string; status: 'completed' | 'held' | 'voided'; total: number }[]> = {
    1: [{ invoice: 'INV-20260809-0006', date: '2026-08-09', status: 'completed', total: 26400 }, { invoice: 'INV-20260803-0002', date: '2026-08-03', status: 'completed', total: 12000 }],
    2: [{ invoice: 'INV-20260805-0004', date: '2026-08-05', status: 'completed', total: 7500 }, { invoice: 'INV-20260728-0011', date: '2026-07-28', status: 'voided', total: 1200 }],
    3: [{ invoice: 'INV-20260814-0009', date: '2026-08-14', status: 'completed', total: 9200 }, { invoice: 'INV-20260806-0003', date: '2026-08-06', status: 'completed', total: 17800 }],
    4: [{ invoice: 'INV-20260813-0005', date: '2026-08-13', status: 'completed', total: 4200 }, { invoice: 'INV-20260801-0001', date: '2026-08-01', status: 'completed', total: 20000 }],
  };
  return [...mine, ...(extra[c.id] ?? [])];
}

export function CustomersScreen() {
  const { lang, t, can, isAdmin, money, scene, sceneKey, onEvent } = useSim();
  const [rows, setRows] = useState<Customer[]>(() => CUSTOMERS.map((c) => ({ ...c })));
  const [ledgers, setLedgers] = useState<Record<number, LedgerRow[]>>(() => Object.fromEntries(CUSTOMERS.map((c) => [c.id, seedLedger(c)])));
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<Modal>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [inline, setInline] = useState<null | 'payment' | 'adjust'>(null);
  const [payAmount, setPayAmount] = useState<number | ''>('');
  const [payNote, setPayNote] = useState('');
  const [adjAmount, setAdjAmount] = useState<number | ''>('');
  const [adjNote, setAdjNote] = useState('');
  const [inlineErr, setInlineErr] = useState('');
  const [flash, setFlash] = useState<string | null>(null);
  const [histFlash, setHistFlash] = useState<string | null>(null);

  useEffect(() => {
    const s = scene as { modal?: 'add' | 'edit' | 'history'; id?: number; recordPayment?: boolean; adjust?: boolean };
    setRows(CUSTOMERS.map((c) => ({ ...c })));
    setLedgers(Object.fromEntries(CUSTOMERS.map((c) => [c.id, seedLedger(c)])));
    setSearch(''); setFlash(null); setHistFlash(null); setInlineErr('');
    setPayAmount(''); setPayNote(''); setAdjAmount(''); setAdjNote('');
    const id = s.id ?? 1;
    if (s.modal === 'add') { setForm(emptyForm); setModal({ kind: 'add' }); }
    else if (s.modal === 'edit') { openEdit(CUSTOMERS.find((c) => c.id === id) ?? CUSTOMERS[0]); }
    else if (s.modal === 'history') { setModal({ kind: 'history', id }); setInline(s.recordPayment ? 'payment' : s.adjust ? 'adjust' : null); }
    else { setModal(null); setInline(null); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  function openEdit(c: Customer) { setForm({ name: c.name, phone: c.phone, email: c.email ?? '', address: c.address ? t(c.address) : '', creditLimit: c.creditLimit }); setModal({ kind: 'edit', id: c.id }); }
  function saveForm() {
    if (!form.name.trim()) return;
    const limit = Number(form.creditLimit) || 0;
    if (modal?.kind === 'edit') {
      setRows((rs) => rs.map((r) => (r.id === modal.id ? { ...r, name: form.name, phone: form.phone, email: form.email || undefined, address: form.address ? L2(form.address, form.address) : undefined, creditLimit: limit } : r)));
      setFlash(lang === 'ur' ? 'تبدیلیاں محفوظ ہو گئیں۔' : 'Changes saved.');
    } else {
      const id = Math.max(...rows.map((r) => r.id)) + 1;
      setRows((rs) => [...rs, { id, name: form.name, phone: form.phone, email: form.email || undefined, address: form.address ? L2(form.address, form.address) : undefined, owes: 0, creditLimit: limit, spent: 0, orders: 0 }]);
      setLedgers((l) => ({ ...l, [id]: [] }));
      setFlash(lang === 'ur' ? `${form.name} شامل ہو گیا۔` : `${form.name} added.`);
    }
    setModal(null); onEvent?.('cus.save'); window.setTimeout(() => setFlash(null), 3000);
  }
  function submitPayment(c: Customer) {
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) { setInlineErr(lang === 'ur' ? 'درست رقم لکھیں۔' : 'Enter a valid amount.'); return; }
    setRows((rs) => rs.map((r) => (r.id === c.id ? { ...r, owes: Math.max(0, r.owes - amt) } : r)));
    setLedgers((l) => ({ ...l, [c.id]: [{ date: '2026-08-16', type: 'payment', note: payNote ? L2(payNote, payNote) : L2('Cash', 'نقد'), amount: -amt }, ...(l[c.id] ?? [])] }));
    setInline(null); setPayAmount(''); setPayNote(''); setInlineErr(''); onEvent?.('cus.payment');
    setHistFlash(lang === 'ur' ? `${money(amt)} کی وصولی درج ہو گئی۔ کھاتہ اپڈیٹ ہو گیا۔` : `Payment of ${money(amt)} recorded. Account updated.`);
    window.setTimeout(() => setHistFlash(null), 3500);
  }
  function submitAdjust(c: Customer) {
    const amt = Number(adjAmount);
    if (!Number.isFinite(amt) || amt === 0) { setInlineErr(lang === 'ur' ? 'صفر کے علاوہ رقم لکھیں۔' : 'Enter a non-zero amount.'); return; }
    if (!adjNote.trim()) { setInlineErr(lang === 'ur' ? 'بیلنس ایڈجسٹ کرنے کے لیے وجہ لکھنا ضروری ہے۔' : 'A reason is required for balance adjustments.'); return; }
    setRows((rs) => rs.map((r) => (r.id === c.id ? { ...r, owes: Math.max(0, r.owes + amt) } : r)));
    setLedgers((l) => ({ ...l, [c.id]: [{ date: '2026-08-16', type: 'adjustment', note: L2(adjNote, adjNote), amount: amt }, ...(l[c.id] ?? [])] }));
    setInline(null); setAdjAmount(''); setAdjNote(''); setInlineErr(''); onEvent?.('cus.adjust');
    setHistFlash(lang === 'ur' ? 'ایڈجسٹمنٹ محفوظ ہو گئی۔' : 'Adjustment saved.');
    window.setTimeout(() => setHistFlash(null), 3500);
  }

  const q = search.trim().toLowerCase();
  const list = rows.filter((r) => !q || r.name.toLowerCase().includes(q) || r.phone.includes(q) || (r.email ?? '').toLowerCase().includes(q));
  const hist = modal?.kind === 'history' ? rows.find((r) => r.id === modal.id) : undefined;
  const isEdit = modal?.kind === 'edit';

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <input type="text" data-spot="cus.search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === 'ur' ? 'نام، فون یا ای میل سے تلاش کریں...' : 'Search by name, phone, or email...'} style={{ width: 320 }} />
          <div className="grow" />
          <button className="s-btn primary" data-spot="cus.add" onClick={() => { setForm(emptyForm); setModal({ kind: 'add' }); }}>+ {lang === 'ur' ? 'گاہک شامل کریں' : 'Add customer'}</button>
        </div>
        {flash && <div className="s-alert success" role="status" style={{ marginBottom: 12 }}>{flash}</div>}
        <div className="s-card" data-spot="cus.table">
          <table>
            <thead><tr><th>{lang === 'ur' ? 'نام' : 'Name'}</th><th>{lang === 'ur' ? 'فون' : 'Phone'}</th><th>{lang === 'ur' ? 'ای میل' : 'Email'}</th><th>{lang === 'ur' ? 'پتہ' : 'Address'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'ادھار (واجب)' : 'Owes'}</th><th /></tr></thead>
            <tbody>
              {list.map((c, i) => (
                <tr key={c.id}>
                  <td><a href="#" style={{ color: 'var(--s-primary)', fontWeight: 600, textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); setInline(null); setModal({ kind: 'history', id: c.id }); }}>{c.name}</a></td>
                  <td className="num">{c.phone}</td>
                  <td className="latin">{c.email ?? ''}</td>
                  <td>{c.address ? t(c.address) : ''}</td>
                  <td style={{ textAlign: 'end' }} data-spot={i === 0 ? 'cus.owes' : undefined}>
                    {c.owes > 0 ? <span className={`s-badge num ${c.owes > c.creditLimit ? 'danger' : 'warn'}`}>{money(c.owes)}</span> : <span className="s-muted num">{money(0)}</span>}
                  </td>
                  <td style={{ textAlign: 'end', whiteSpace: 'nowrap' }}>
                    <button className="s-btn sm" data-spot={i === 0 ? 'cus.history-btn' : undefined} onClick={() => { setInline(null); setModal({ kind: 'history', id: c.id }); }}>{lang === 'ur' ? 'کھاتہ' : 'History'}</button>{' '}
                    <button className="s-btn sm" onClick={() => openEdit(c)}>{lang === 'ur' ? 'ترمیم' : 'Edit'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="s-empty">{lang === 'ur' ? 'کوئی گاہک نہیں ملا۔' : 'No customers yet.'}</div>}
        </div>
      </div>

      {/* ── Add / Edit ── */}
      {(modal?.kind === 'add' || modal?.kind === 'edit') && (
        <div className="s-modal-bg"><div className="s-modal narrow" data-spot="cus.modal">
          <div className="s-modal-h"><h2>{isEdit ? (lang === 'ur' ? 'گاہک میں ترمیم' : 'Edit customer') : (lang === 'ur' ? 'گاہک شامل کریں' : 'Add customer')}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <label>{lang === 'ur' ? 'نام' : 'Name'}</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <label>{lang === 'ur' ? 'فون' : 'Phone'}</label><input type="tel" value={form.phone} className="num" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <label>{lang === 'ur' ? 'ای میل' : 'Email'}</label><input type="email" value={form.email} className="latin" onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label>{lang === 'ur' ? 'پتہ' : 'Address'}</label><textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <div data-spot="cus.modal.credit-limit">
              <label>{lang === 'ur' ? 'ادھار کی حد' : 'Credit limit'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>-- {lang === 'ur' ? 'زیادہ سے زیادہ جتنا یہ گاہک کھاتے پر ادھار رکھ سکتا ہے۔ 0 = ادھار کی اجازت نہیں۔' : 'max this customer can owe on their account (udhaar). 0 = no credit allowed.'}</span></label>
              <input type="number" min={0} value={form.creditLimit} className="num" onChange={(e) => setForm({ ...form, creditLimit: e.target.value === '' ? '' : Number(e.target.value) })} />
            </div>
          </div>
          <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={saveForm}>{isEdit ? (lang === 'ur' ? 'تبدیلیاں محفوظ کریں' : 'Save changes') : (lang === 'ur' ? 'شامل کریں' : 'Add')}</button></div>
        </div></div>
      )}

      {/* ── History / khata ── */}
      {hist && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="cus.history" style={{ maxWidth: 620 }}>
          <div className="s-modal-h"><div><h2>{hist.name}</h2><div className="s-muted num" style={{ fontSize: 11.5 }}>{hist.phone}{hist.phone && hist.email ? ' · ' : ''}<span className="latin">{hist.email ?? ''}</span></div></div><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <div className="s-stat-grid" data-spot="cus.history.stats" style={{ marginBottom: 12 }}>
              <div className="s-stat" style={{ padding: '10px 12px' }}><div className="lbl">{lang === 'ur' ? 'کل خریداری' : 'Total spent'}</div><div className="val num" style={{ fontSize: 16 }}>{money(hist.spent)}</div></div>
              <div className="s-stat" style={{ padding: '10px 12px' }}><div className="lbl">{lang === 'ur' ? 'آرڈرز' : 'Orders'}</div><div className="val num" style={{ fontSize: 16 }}>{hist.orders}</div></div>
              <div className="s-stat" style={{ padding: '10px 12px' }}><div className="lbl">{lang === 'ur' ? 'فی الحال ادھار' : 'Currently owes'}</div><div className={`val num ${hist.owes > 0 ? 'neg' : ''}`} style={{ fontSize: 16 }}>{money(hist.owes)}</div></div>
              <div className="s-stat" style={{ padding: '10px 12px' }}><div className="lbl">{lang === 'ur' ? 'ادھار کی حد' : 'Credit limit'}</div><div className="val num" style={{ fontSize: 16 }}>{money(hist.creditLimit)}</div></div>
            </div>
            <div className="s-row">
              {can('credit_sales') && <button className="s-btn primary" data-spot="cus.history.record-payment" onClick={() => { setInline(inline === 'payment' ? null : 'payment'); setInlineErr(''); }}>{lang === 'ur' ? 'وصولی درج کریں' : 'Record payment received'}</button>}
              {isAdmin && <button className="s-btn" data-spot="cus.history.adjust" onClick={() => { setInline(inline === 'adjust' ? null : 'adjust'); setInlineErr(''); }}>{lang === 'ur' ? 'بیلنس ایڈجسٹ کریں' : 'Adjust balance'}</button>}
            </div>
            {histFlash && <div className="s-alert success" role="status" style={{ marginTop: 10 }}>{histFlash}</div>}
            {inline === 'payment' && (
              <div style={{ border: '1px solid var(--s-border)', borderRadius: 8, padding: 12, marginTop: 10 }}>
                <label style={{ marginTop: 0 }}>{lang === 'ur' ? 'وصول شدہ رقم' : 'Amount received'}</label>
                <input type="number" min={1} value={payAmount} className="num" autoFocus onChange={(e) => setPayAmount(e.target.value === '' ? '' : Number(e.target.value))} onKeyDown={(e) => { if (e.key === 'Enter') submitPayment(hist); }} />
                <label>{lang === 'ur' ? 'نوٹ (اختیاری)' : 'Note (optional)'}</label>
                <input type="text" value={payNote} onChange={(e) => setPayNote(e.target.value)} placeholder={lang === 'ur' ? 'مثلاً: نقد، بینک ٹرانسفر ریف...' : 'e.g. cash, bank transfer ref...'} />
                {inlineErr && <div className="s-alert danger" style={{ marginTop: 8 }}>{inlineErr}</div>}
                <div className="s-row" style={{ justifyContent: 'flex-end', marginTop: 10 }}><button className="s-btn" onClick={() => { setInline(null); setInlineErr(''); }}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={() => submitPayment(hist)}>{lang === 'ur' ? 'وصولی محفوظ کریں' : 'Save payment'}</button></div>
              </div>)}
            {inline === 'adjust' && (
              <div style={{ border: '1px solid var(--s-border)', borderRadius: 8, padding: 12, marginTop: 10 }}>
                <label style={{ marginTop: 0 }}>{lang === 'ur' ? 'ایڈجسٹمنٹ رقم' : 'Adjustment amount'} <span className="s-help" style={{ display: 'inline', fontWeight: 400 }}>-- {lang === 'ur' ? 'مثبت رقم ادھار بڑھاتی ہے، منفی کم کرتی/معاف کرتی ہے' : 'positive adds to balance owed, negative reduces/writes it off'}</span></label>
                <input type="number" value={adjAmount} className="num" autoFocus onChange={(e) => setAdjAmount(e.target.value === '' ? '' : Number(e.target.value))} />
                <label>{lang === 'ur' ? 'وجہ (لازمی)' : 'Reason (required)'}</label>
                <input type="text" value={adjNote} onChange={(e) => setAdjNote(e.target.value)} placeholder={lang === 'ur' ? 'مثلاً: معاف کیا، اندراج کی غلطی درست کی...' : 'e.g. write-off, correcting a data-entry error...'} />
                {inlineErr && <div className="s-alert danger" style={{ marginTop: 8 }}>{inlineErr}</div>}
                <div className="s-row" style={{ justifyContent: 'flex-end', marginTop: 10 }}><button className="s-btn" onClick={() => { setInline(null); setInlineErr(''); }}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={() => submitAdjust(hist)}>{lang === 'ur' ? 'ایڈجسٹمنٹ محفوظ کریں' : 'Save adjustment'}</button></div>
              </div>)}

            <h3 style={{ fontSize: 13, margin: '16px 0 6px' }}>{lang === 'ur' ? 'کھاتہ (لیجر)' : 'Account ledger'}</h3>
            <div data-spot="cus.history.ledger">
              {!(ledgers[hist.id] ?? []).length ? <p className="s-help">{lang === 'ur' ? 'ابھی کوئی ادھار سرگرمی نہیں۔' : 'No credit activity yet.'}</p> : (
                <table>
                  <thead><tr><th>{lang === 'ur' ? 'تاریخ' : 'Date'}</th><th>{lang === 'ur' ? 'قسم' : 'Type'}</th><th>{lang === 'ur' ? 'نوٹ' : 'Note'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'رقم' : 'Amount'}</th></tr></thead>
                  <tbody>
                    {(ledgers[hist.id] ?? []).map((e, i) => (
                      <tr key={i}>
                        <td className="num">{fmtDate(e.date)}</td>
                        <td>{t(LEDGER_LABEL[e.type])}</td>
                        <td>{e.invoice ? <span className="latin">{lang === 'ur' ? 'انوائس' : 'Invoice'} {e.invoice}</span> : e.note ? t(e.note) : ''}</td>
                        <td className="num" style={{ textAlign: 'end', fontWeight: 700, color: e.amount > 0 ? 'var(--s-danger)' : 'var(--s-success)' }}>{e.amount > 0 ? '+' : '−'}{money(Math.abs(e.amount))}</td>
                      </tr>))}
                  </tbody>
                </table>)}
            </div>

            <h3 style={{ fontSize: 13, margin: '16px 0 6px' }}>{lang === 'ur' ? 'خریداری کی تاریخ' : 'Purchase history'}</h3>
            <div data-spot="cus.history.purchases">
              {!seedPurchases(hist).length ? <p className="s-help">{lang === 'ur' ? 'ابھی کوئی خریداری نہیں۔' : 'No purchases yet.'}</p> : (
                <table>
                  <thead><tr><th>{lang === 'ur' ? 'انوائس' : 'Invoice'}</th><th>{lang === 'ur' ? 'تاریخ' : 'Date'}</th><th>{lang === 'ur' ? 'حالت' : 'Status'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'کل' : 'Total'}</th></tr></thead>
                  <tbody>
                    {seedPurchases(hist).map((s) => (
                      <tr key={s.invoice}>
                        <td className="latin">{s.invoice}</td>
                        <td className="num">{fmtDate(s.date)}</td>
                        <td><span className={`s-badge ${s.status === 'completed' ? 'success' : s.status === 'voided' ? 'danger' : 'warn'}`}>{s.status === 'completed' ? (lang === 'ur' ? 'مکمل' : 'completed') : s.status === 'voided' ? (lang === 'ur' ? 'منسوخ' : 'voided') : (lang === 'ur' ? 'روکی گئی' : 'held')}</span></td>
                        <td className="s-money num" style={{ textAlign: 'end' }}>{money(s.total)}</td>
                      </tr>))}
                  </tbody>
                </table>)}
            </div>
          </div>
          <div className="s-modal-f"><button className="s-btn primary" onClick={() => setModal(null)}>{lang === 'ur' ? 'بند کریں' : 'Close'}</button></div>
        </div></div>
      )}
    </SimShell>
  );
}
