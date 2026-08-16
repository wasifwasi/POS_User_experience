'use client';
import { useEffect, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { SUPPLIERS } from '@/lib/demoData';
import type { L } from '@/lib/i18n';

type Supplier = { id: number; name: string; phone: string; email?: string; address?: L };
type Modal = null | { kind: 'add' } | { kind: 'edit'; id: number };
type Form = { name: string; phone: string; email: string; address: string };
const emptyForm: Form = { name: '', phone: '', email: '', address: '' };

export function SuppliersScreen() {
  const { lang, t, scene, sceneKey, onEvent } = useSim();
  const [rows, setRows] = useState<Supplier[]>(() => SUPPLIERS.map((s) => ({ ...s })));
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<Modal>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    const s = scene as { modal?: 'add' };
    setRows(SUPPLIERS.map((x) => ({ ...x }))); setSearch(''); setFlash(null); setForm(emptyForm);
    setModal(s.modal === 'add' ? { kind: 'add' } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  function openEdit(s: Supplier) { setForm({ name: s.name, phone: s.phone, email: s.email ?? '', address: s.address ? t(s.address) : '' }); setModal({ kind: 'edit', id: s.id }); }
  function save() {
    if (!form.name.trim()) return;
    const patch = { name: form.name, phone: form.phone, email: form.email || undefined, address: form.address ? L2(form.address, form.address) : undefined };
    if (modal?.kind === 'edit') { setRows((rs) => rs.map((r) => (r.id === modal.id ? { ...r, ...patch } : r))); setFlash(lang === 'ur' ? 'تبدیلیاں محفوظ ہو گئیں۔' : 'Changes saved.'); }
    else { setRows((rs) => [...rs, { id: Math.max(...rs.map((r) => r.id)) + 1, ...patch }]); setFlash(lang === 'ur' ? `${form.name} شامل ہو گیا۔` : `${form.name} added.`); }
    setModal(null); onEvent?.('sup.save'); window.setTimeout(() => setFlash(null), 3000);
  }

  const q = search.trim().toLowerCase();
  const list = rows.filter((r) => !q || r.name.toLowerCase().includes(q) || r.phone.includes(q) || (r.email ?? '').toLowerCase().includes(q));
  const isEdit = modal?.kind === 'edit';

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === 'ur' ? 'نام، فون یا ای میل سے تلاش کریں...' : 'Search by name, phone, or email...'} style={{ width: 320 }} />
          <div className="grow" />
          <button className="s-btn primary" data-spot="sup.add" onClick={() => { setForm(emptyForm); setModal({ kind: 'add' }); }}>+ {lang === 'ur' ? 'سپلائر شامل کریں' : 'Add supplier'}</button>
        </div>
        {flash && <div className="s-alert success" role="status" style={{ marginBottom: 12 }}>{flash}</div>}
        <div className="s-card" data-spot="sup.table">
          <table>
            <thead><tr><th>{lang === 'ur' ? 'نام' : 'Name'}</th><th>{lang === 'ur' ? 'فون' : 'Phone'}</th><th>{lang === 'ur' ? 'ای میل' : 'Email'}</th><th>{lang === 'ur' ? 'پتہ' : 'Address'}</th><th /></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td className="num">{s.phone}</td>
                  <td className="latin">{s.email ?? ''}</td>
                  <td>{s.address ? t(s.address) : ''}</td>
                  <td style={{ textAlign: 'end' }}><button className="s-btn sm" onClick={() => openEdit(s)}>{lang === 'ur' ? 'ترمیم' : 'Edit'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="s-empty">{lang === 'ur' ? 'ابھی کوئی سپلائر نہیں۔' : 'No suppliers yet.'}</div>}
        </div>
      </div>

      {modal && (
        <div className="s-modal-bg"><div className="s-modal narrow" data-spot="sup.modal">
          <div className="s-modal-h"><h2>{isEdit ? (lang === 'ur' ? 'سپلائر میں ترمیم' : 'Edit supplier') : (lang === 'ur' ? 'سپلائر شامل کریں' : 'Add supplier')}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <label>{lang === 'ur' ? 'نام' : 'Name'}</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={lang === 'ur' ? 'مثلاً: کراچی موبائل ہب' : 'e.g. Karachi Mobile Hub'} />
            <label>{lang === 'ur' ? 'فون' : 'Phone'}</label><input type="tel" value={form.phone} className="num" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <label>{lang === 'ur' ? 'ای میل' : 'Email'}</label><input type="email" value={form.email} className="latin" onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label>{lang === 'ur' ? 'پتہ' : 'Address'}</label><textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={save}>{isEdit ? (lang === 'ur' ? 'تبدیلیاں محفوظ کریں' : 'Save changes') : (lang === 'ur' ? 'شامل کریں' : 'Add')}</button></div>
        </div></div>
      )}
    </SimShell>
  );
}
