'use client';
import { useEffect, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { EXPENSES, type Expense } from '@/lib/demoData';
import type { L } from '@/lib/i18n';

type Method = 'cash' | 'card' | 'bank_transfer' | 'other';
type Form = { category: string; amount: number | ''; date: string; method: Method; note: string; receipt: string };
const METHOD_LABEL: Record<string, L> = { cash: L2('cash', 'نقد'), card: L2('card', 'کارڈ'), bank_transfer: L2('bank transfer', 'بینک ٹرانسفر'), other: L2('other', 'دیگر') };
const CATEGORY_UR: Record<string, string> = { Utilities: 'یوٹیلیٹی', Rent: 'کرایہ', Supplies: 'سامان', Transport: 'ٹرانسپورٹ' };
const TODAY = '2026-08-16';
const emptyForm: Form = { category: '', amount: '', date: TODAY, method: 'cash', note: '', receipt: '' };
const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

export function ExpensesScreen() {
  const { lang, t, isAdmin, user, money, scene, sceneKey, onEvent } = useSim();
  const [rows, setRows] = useState<Expense[]>(() => EXPENSES.map((e) => ({ ...e })));
  const [modal, setModal] = useState<'add' | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [err, setErr] = useState('');
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    const s = scene as { modal?: 'add' };
    setRows(EXPENSES.map((e) => ({ ...e }))); setForm(emptyForm); setErr(''); setFlash(null);
    setModal(s.modal === 'add' ? 'add' : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const total = rows.reduce((a, e) => a + e.amount, 0);
  const firstId = rows[0]?.id;

  function save() {
    const amt = Number(form.amount);
    if (!form.category.trim() || form.amount === '') { setErr(lang === 'ur' ? 'کیٹیگری اور رقم لکھیں۔' : 'Enter a category and an amount.'); return; }
    if (!Number.isFinite(amt) || amt <= 0) { setErr(lang === 'ur' ? 'رقم صفر سے زیادہ ہونی چاہیے۔' : 'Amount has to be a positive number.'); return; }
    const cat = form.category.trim();
    const row: Expense = { id: Math.max(0, ...rows.map((r) => r.id)) + 1, date: form.date || TODAY, category: L2(cat, CATEGORY_UR[cat] ?? cat), method: form.method, note: L2(form.note, form.note), amount: amt, by: user.username, receipt: !!form.receipt };
    setRows((rs) => [row, ...rs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id)));
    setModal(null); setForm(emptyForm); setErr(''); onEvent?.('exp.save');
    setFlash(lang === 'ur' ? `${money(amt)} کا خرچ درج ہو گیا۔` : `Expense of ${money(amt)} logged.`); window.setTimeout(() => setFlash(null), 3000);
  }
  function remove(id: number) {
    if (!window.confirm(lang === 'ur' ? 'یہ خرچ حذف کریں؟ یہ واپس نہیں ہو سکتا۔' : 'Delete this expense? This cannot be undone.')) return;
    setRows((rs) => rs.filter((r) => r.id !== id));
  }

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <div className="grow" />
          <button className="s-btn primary" data-spot="exp.add" onClick={() => { setForm(emptyForm); setErr(''); setModal('add'); }}>+ {lang === 'ur' ? 'خرچ درج کریں' : 'Log expense'}</button>
        </div>
        {flash && <div className="s-alert success" role="status" style={{ marginBottom: 12 }}>{flash}</div>}
        <p className="s-help" data-spot="exp.total" style={{ marginBottom: 10, fontSize: 12.5 }}>{lang === 'ur' ? 'کل (آخری 500 اندراج)' : 'Total (last 500 entries)'}: <b className="num" style={{ color: 'var(--s-text)' }}>{money(total)}</b></p>
        <div className="s-card" data-spot="exp.table">
          <table>
            <thead><tr><th>{lang === 'ur' ? 'تاریخ' : 'Date'}</th><th>{lang === 'ur' ? 'کیٹیگری' : 'Category'}</th><th>{lang === 'ur' ? 'طریقہ' : 'Method'}</th><th>{lang === 'ur' ? 'نوٹ' : 'Note'}</th><th>{lang === 'ur' ? 'رسید' : 'Receipt'}</th><th>{lang === 'ur' ? 'درج کیا' : 'Logged by'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'رقم' : 'Amount'}</th>{isAdmin && <th />}</tr></thead>
            <tbody>
              {rows.map((e) => {
                const spot = isAdmin && e.id === firstId ? 'exp.delete' : undefined;
                return (
                  <tr key={e.id}>
                    <td className="num">{fmtDate(e.date)}</td>
                    <td style={{ fontWeight: 600 }}>{t(e.category)}</td>
                    <td>{t(METHOD_LABEL[e.method] ?? L2(e.method, e.method))}</td>
                    <td>{t(e.note)}</td>
                    <td>{e.receipt ? <a href="#" style={{ color: 'var(--s-primary)', fontWeight: 600, textDecoration: 'none' }} onClick={(ev) => ev.preventDefault()}>{lang === 'ur' ? 'دیکھیں' : 'View'}</a> : <span className="s-muted">--</span>}</td>
                    <td className="latin">{e.by}</td>
                    <td className="s-money num" style={{ textAlign: 'end' }}>{money(e.amount)}</td>
                    {isAdmin && <td style={{ textAlign: 'end' }}><button className="s-x" data-spot={spot} title={lang === 'ur' ? 'حذف کریں' : 'Delete'} onClick={() => remove(e.id)} style={{ color: 'var(--s-danger)' }}>✕</button></td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <div className="s-empty">{lang === 'ur' ? 'ابھی کوئی خرچ درج نہیں۔' : 'No expenses logged yet.'}</div>}
        </div>
      </div>

      {modal === 'add' && (
        <div className="s-modal-bg"><div className="s-modal narrow" data-spot="exp.modal">
          <div className="s-modal-h"><h2>{lang === 'ur' ? 'خرچ درج کریں' : 'Log expense'}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <label>{lang === 'ur' ? 'کیٹیگری' : 'Category'}</label>
            <input type="text" list="sim-exp-categories" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder={lang === 'ur' ? 'مثلاً: یوٹیلیٹی، کرایہ، سامان' : 'e.g. Utilities, Rent, Supplies'} />
            <datalist id="sim-exp-categories"><option value="Utilities" /><option value="Rent" /><option value="Supplies" /><option value="Transport" /></datalist>
            <div className="s-form-2">
              <div><label>{lang === 'ur' ? 'رقم' : 'Amount'}</label><input type="number" min={1} value={form.amount} className="num" onChange={(e) => setForm({ ...form, amount: e.target.value === '' ? '' : Number(e.target.value) })} /></div>
              <div><label>{lang === 'ur' ? 'تاریخ' : 'Date'}</label><input type="date" value={form.date} className="num" onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            </div>
            <div data-spot="exp.modal.method">
              <label>{lang === 'ur' ? 'ادائیگی کا طریقہ' : 'Payment method'}</label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as Method })}>
                <option value="cash">{lang === 'ur' ? 'نقد' : 'Cash'}</option>
                <option value="card">{lang === 'ur' ? 'کارڈ' : 'Card'}</option>
                <option value="bank_transfer">{lang === 'ur' ? 'بینک ٹرانسفر' : 'Bank transfer'}</option>
                <option value="other">{lang === 'ur' ? 'دیگر' : 'Other'}</option>
              </select>
            </div>
            <label>{lang === 'ur' ? 'نوٹ (اختیاری)' : 'Note (optional)'}</label>
            <textarea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder={lang === 'ur' ? 'مثلاً: بجلی کا بل (اگست)' : 'e.g. Electricity bill (Aug)'} />
            <div data-spot="exp.modal.receipt">
              <label>{lang === 'ur' ? 'رسید کی تصویر (اختیاری)' : 'Receipt photo (optional)'}</label>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setForm({ ...form, receipt: e.target.files?.[0]?.name ?? '' })} style={{ fontSize: 12 }} />
              <div className="s-help">{form.receipt ? (lang === 'ur' ? `منتخب: ${form.receipt}` : `Selected: ${form.receipt}`) : (lang === 'ur' ? 'PNG، JPEG یا WebP -- زیادہ سے زیادہ 2MB' : 'PNG, JPEG or WebP -- 2MB max')}</div>
            </div>
            {err && <div className="s-alert danger" style={{ marginTop: 10 }}>{err}</div>}
          </div>
          <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={save}>{lang === 'ur' ? 'خرچ محفوظ کریں' : 'Save expense'}</button></div>
        </div></div>
      )}
    </SimShell>
  );
}
