'use client';
import { useEffect, useState } from 'react';
import { useSim } from '../SimContext';
import { SimShell } from '../SimShell';
import { STAFF, PERM_LABELS, type StaffRow } from '@/lib/demoData';
import { ALL_PERMS, type PermKey } from '@/lib/types';

type Modal = null | { kind: 'add' } | { kind: 'edit'; id: number };
type Form = { username: string; name: string; password: string; perms: PermKey[]; active: boolean };

const EMPTY: Form = { username: '', name: '', password: '', perms: ['sales'], active: true };

export function StaffScreen() {
  const { lang, t, scene, sceneKey, onEvent } = useSim();
  const [rows, setRows] = useState<StaffRow[]>(STAFF);
  const [modal, setModal] = useState<Modal>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  function open(m: Modal) {
    setError(null);
    if (m?.kind === 'edit') {
      const u = rows.find((r) => r.id === m.id);
      if (!u) return;
      setForm({ username: u.username, name: u.name, password: '', perms: [...u.permissions], active: u.active });
    } else setForm(EMPTY);
    setModal(m);
  }

  useEffect(() => {
    const s = scene as { modal?: 'add' | 'edit'; id?: number };
    setRows(STAFF); setFlash(null);
    if (s.modal === 'add') open({ kind: 'add' });
    else if (s.modal === 'edit') open({ kind: 'edit', id: s.id ?? STAFF[0].id });
    else setModal(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const togglePerm = (k: PermKey) => setForm((f) => ({ ...f, perms: f.perms.includes(k) ? f.perms.filter((p) => p !== k) : [...f.perms, k] }));
  const say = (m: string) => { setFlash(m); window.setTimeout(() => setFlash(null), 3500); };

  function submit() {
    if (modal?.kind === 'add') {
      if (!form.username.trim()) return setError(lang === 'ur' ? 'یوزر نیم درکار ہے۔' : 'Username is required.');
      if (form.password.length < 6) return setError(lang === 'ur' ? 'پاس ورڈ کم از کم 6 حروف کا ہو۔' : 'Password must be at least 6 characters.');
      setRows((r) => [...r, { id: Math.max(...r.map((x) => x.id)) + 1, username: form.username.trim().toLowerCase(), name: form.name.trim(), permissions: form.perms, active: true }]);
      setModal(null); say(lang === 'ur' ? `اسٹاف اکاؤنٹ "${form.username}" بن گیا۔` : `Staff account "${form.username}" created.`); onEvent?.('staff.add');
    } else if (modal?.kind === 'edit') {
      if (form.password && form.password.length < 6) return setError(lang === 'ur' ? 'نیا پاس ورڈ کم از کم 6 حروف کا ہو۔' : 'New password must be at least 6 characters.');
      setRows((r) => r.map((u) => (u.id === modal.id ? { ...u, name: form.name.trim(), permissions: form.perms, active: form.active } : u)));
      setModal(null); say(lang === 'ur' ? 'محفوظ ہو گیا۔ اجازتوں کی تبدیلی سرگرمی لاگ میں درج ہوتی ہے۔' : 'Saved. Permission changes are logged in the Activity Log.'); onEvent?.('staff.save');
    }
  }

  const isEdit = modal?.kind === 'edit';

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <div className="grow" />
          <button className="s-btn primary" data-spot="staff.add" onClick={() => open({ kind: 'add' })}>+ {lang === 'ur' ? 'اسٹاف شامل کریں' : 'Add staff'}</button>
        </div>
        {flash && <div className="s-alert success" role="status" style={{ marginBottom: 12 }}>{flash}</div>}
        <div className="s-card" data-spot="staff.table">
          <table>
            <thead><tr>
              <th>{lang === 'ur' ? 'یوزر نیم' : 'Username'}</th>
              <th>{lang === 'ur' ? 'پورا نام' : 'Full name'}</th>
              <th>{lang === 'ur' ? 'اجازتیں' : 'Permissions'}</th>
              <th>{lang === 'ur' ? 'حیثیت' : 'Status'}</th>
              <th />
            </tr></thead>
            <tbody>
              {rows.map((u, i) => (
                <tr key={u.id}>
                  <td className="latin" style={{ fontWeight: 600 }}>{u.username}</td>
                  <td>{u.name}</td>
                  <td data-spot={i === 0 ? 'staff.perms' : undefined}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 520 }}>
                      {u.permissions.length ? u.permissions.map((p) => <span key={p} className="s-badge">{t(PERM_LABELS[p].label)}</span>) : <span className="s-help">{lang === 'ur' ? 'کوئی نہیں' : 'none'}</span>}
                    </div>
                  </td>
                  <td>{u.active ? <span className="s-badge success">{lang === 'ur' ? 'فعال' : 'active'}</span> : <span className="s-badge danger">{lang === 'ur' ? 'غیر فعال' : 'disabled'}</span>}</td>
                  <td style={{ textAlign: 'end' }}><button className="s-btn sm" onClick={() => open({ kind: 'edit', id: u.id })}>{lang === 'ur' ? 'ترمیم' : 'Edit'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="s-help" style={{ marginTop: 10 }}>{lang === 'ur' ? 'بزنس ایڈمن کو ہر چیز کی اجازت ہے۔ عملے کو صرف وہی نظر آتا ہے جس کی اجازت آپ نے دی۔' : 'The Business Admin can do everything. Staff only see the pages you tick here.'}</p>
      </div>

      {modal && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="staff.modal">
          <div className="s-modal-h">
            <h2>{isEdit ? (lang === 'ur' ? 'اسٹاف اکاؤنٹ میں ترمیم' : 'Edit staff account') : (lang === 'ur' ? 'اسٹاف اکاؤنٹ شامل کریں' : 'Add staff account')}</h2>
            <button className="s-x" onClick={() => setModal(null)} aria-label="Close">✕</button>
          </div>
          <div className="s-modal-b">
            {!isEdit && (<>
              <label>{lang === 'ur' ? 'یوزر نیم' : 'Username'}</label>
              <input type="text" className="latin" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="off" placeholder={lang === 'ur' ? 'مثلاً: usman' : 'e.g. usman'} />
            </>)}
            <label>{lang === 'ur' ? 'پورا نام' : 'Full name'}</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div data-spot="staff.modal.password">
              <label>{isEdit ? (lang === 'ur' ? 'نیا پاس ورڈ (خالی چھوڑیں تو پرانا رہے گا)' : 'New password (leave blank to keep current)') : (lang === 'ur' ? 'پاس ورڈ' : 'Password')}</label>
              <input type="password" className="latin" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" placeholder={lang === 'ur' ? 'کم از کم 6 حروف' : 'min 6 characters'} />
            </div>
            <label>{lang === 'ur' ? 'اجازتیں' : 'Permissions'}</label>
            <div data-spot="staff.modal.perms" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
              {ALL_PERMS.map((k) => (
                <label key={k} className="s-check" data-spot={`staff.perm.${k}`}>
                  <input type="checkbox" checked={form.perms.includes(k)} onChange={() => togglePerm(k)} />
                  <span>{t(PERM_LABELS[k].label)}<small>{t(PERM_LABELS[k].hint)}</small></span>
                </label>
              ))}
            </div>
            {isEdit && (
              <label className="s-check" data-spot="staff.modal.active" style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--s-border)' }}>
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <span>{lang === 'ur' ? 'اکاؤنٹ فعال' : 'Account active'}<small>{lang === 'ur' ? 'غیر فعال کریں تو یہ شخص لاگ ان نہیں کر سکے گا، لیکن اس کا ریکارڈ رہے گا۔' : 'Untick to stop this person logging in — their history stays.'}</small></span>
              </label>
            )}
            {error && <div className="s-alert danger" style={{ marginTop: 10 }}>{error}</div>}
          </div>
          <div className="s-modal-f">
            <button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button>
            <button className="s-btn primary" onClick={submit}>{isEdit ? (lang === 'ur' ? 'تبدیلیاں محفوظ کریں' : 'Save changes') : (lang === 'ur' ? 'اسٹاف شامل کریں' : 'Add staff')}</button>
          </div>
        </div></div>
      )}
    </SimShell>
  );
}
