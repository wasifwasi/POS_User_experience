'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSim } from '../SimContext';
import { SimShell } from '../SimShell';
import { ACTIVITY } from '@/lib/demoData';

const LEVEL_BADGE: Record<string, string> = { info: '', warn: 'warn', error: 'danger' };
const CAT_LABEL: Record<string, { en: string; ur: string }> = {
  sales: { en: 'Sales', ur: 'فروخت' }, staff: { en: 'Staff', ur: 'عملہ' }, inventory: { en: 'Inventory', ur: 'انوینٹری' },
  auth: { en: 'Auth', ur: 'لاگ ان' }, cashup: { en: 'Cashup', ur: 'کیش گنتی' }, settings: { en: 'Settings', ur: 'ترتیبات' },
};
const PAGE_SIZE = 50;

function fmtWhen(s: string, lang: 'en' | 'ur') {
  // "2026-08-16 14:22" -> "16 Aug 2026, 2:22 PM"
  const [d, tm] = s.split(' ');
  const [y, m, day] = d.split('-').map(Number);
  const [hh, mm] = tm.split(':').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthsUr = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  const h12 = hh % 12 || 12;
  const ampm = hh >= 12 ? 'PM' : 'AM';
  return `${day} ${(lang === 'ur' ? monthsUr : months)[m - 1]} ${y}, ${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
}

export function ActivityLogScreen() {
  const { lang, t, scene, sceneKey } = useSim();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const s = scene as { level?: string; category?: string; q?: string };
    setQ(s.q ?? ''); setCategory(s.category ?? ''); setLevel(s.level ?? ''); setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const categories = useMemo(() => Array.from(new Set(ACTIVITY.map((a) => a.category))), []);
  const rows = useMemo(() => ACTIVITY.filter((a) =>
    (!category || a.category === category) &&
    (!level || a.level === level) &&
    (!q.trim() || t(a.msg).toLowerCase().includes(q.trim().toLowerCase()) || a.msg.en.toLowerCase().includes(q.trim().toLowerCase()) || a.by.toLowerCase().includes(q.trim().toLowerCase()))
  ), [q, category, level, t]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const levelLabel = (l: string) => (lang === 'ur' ? ({ info: 'معلومات', warn: 'انتباہ', error: 'خرابی' } as Record<string, string>)[l] ?? l : l);
  const catLabel = (c: string) => (CAT_LABEL[c] ? t(CAT_LABEL[c]) : c.charAt(0).toUpperCase() + c.slice(1));

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <input type="text" data-spot="act.search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={lang === 'ur' ? 'پیغامات میں تلاش…' : 'Search messages...'} style={{ maxWidth: 240 }} />
          <select data-spot="act.category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="">{lang === 'ur' ? 'تمام زمرے' : 'All categories'}</option>
            {categories.map((c) => <option key={c} value={c}>{catLabel(c)}</option>)}
          </select>
          <select data-spot="act.level" value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }}>
            <option value="">{lang === 'ur' ? 'تمام درجے' : 'All levels'}</option>
            <option value="info">{lang === 'ur' ? 'معلومات' : 'Info'}</option>
            <option value="warn">{lang === 'ur' ? 'انتباہ' : 'Warning'}</option>
            <option value="error">{lang === 'ur' ? 'خرابی' : 'Error'}</option>
          </select>
          <div className="grow" />
          <span className="s-help num" data-spot="act.count" style={{ margin: 0 }}>{rows.length ? (lang === 'ur' ? `${rows.length} اندراجات` : `${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}`) : ''}</span>
        </div>

        <div className="s-card" data-spot="act.table">
          {visible.length ? (
            <table>
              <thead><tr>
                <th>{lang === 'ur' ? 'کب' : 'When'}</th>
                <th>{lang === 'ur' ? 'درجہ' : 'Level'}</th>
                <th>{lang === 'ur' ? 'زمرہ' : 'Category'}</th>
                <th>{lang === 'ur' ? 'پیغام' : 'Message'}</th>
                <th>{lang === 'ur' ? 'کس نے' : 'By'}</th>
              </tr></thead>
              <tbody>
                {visible.map((r, i) => (
                  <tr key={i}>
                    <td className="num" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>{fmtWhen(r.when, lang)}</td>
                    <td><span className={`s-badge ${LEVEL_BADGE[r.level] ?? ''}`}>{levelLabel(r.level)}</span></td>
                    <td><span className="s-badge">{catLabel(r.category)}</span></td>
                    <td>{t(r.msg)}</td>
                    <td className="latin">{r.by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="s-empty">{lang === 'ur' ? 'اس فلٹر پر کوئی سرگرمی نہیں ملی۔' : 'No activity found for this filter.'}</div>
          )}
        </div>

        <div data-spot="act.pager" className="s-row" style={{ marginTop: 14 }}>
          <button className="s-btn" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>← {lang === 'ur' ? 'نئے' : 'Newer'}</button>
          <span className="s-help num" style={{ margin: 0 }}>{lang === 'ur' ? `صفحہ ${page} از ${pageCount}` : `Page ${page} of ${pageCount}`}</span>
          <button className="s-btn" disabled={page >= pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))}>{lang === 'ur' ? 'پرانے' : 'Older'} →</button>
        </div>
        <p className="s-help" style={{ marginTop: 10 }}>{lang === 'ur' ? 'ہر لاگ ان، رعایت، قیمت کی تبدیلی، منسوخی، واپسی اور اجازتوں کی تبدیلی یہاں خود بخود درج ہوتی ہے — عملہ اسے مٹا نہیں سکتا۔' : 'Every login, discount, price override, void, return and permission change is recorded here automatically — staff cannot delete it.'}</p>
      </div>
    </SimShell>
  );
}
