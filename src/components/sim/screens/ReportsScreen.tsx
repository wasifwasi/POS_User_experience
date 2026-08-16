'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { ITEMS, WEEK } from '@/lib/demoData';
import type { L } from '@/lib/i18n';

type Preset = 'today' | '7d' | '30d';
type Point = { label: string; value: number };

const TODAY = '2026-08-16';
const RANGES: Record<Preset, [string, string]> = { today: [TODAY, TODAY], '7d': ['2026-08-10', TODAY], '30d': ['2026-07-18', TODAY] };

// Item quantities sold per range (index = ITEMS order). The 7-day vector is
// solved so revenue = Rs 497,378 and cost = Rs 361,900 exactly (spec numbers).
const QTY: Record<Preset, number[]> = {
  today: [0, 0, 9, 18, 2, 2, 4, 2, 12, 22, 10, 0],
  '7d': [3, 2, 53, 37, 13, 10, 7, 8, 19, 152, 73, 7],
  '30d': [12, 9, 220, 160, 55, 42, 31, 34, 84, 610, 300, 28],
};
const SALE_COUNT: Record<Preset, number> = { today: 23, '7d': 141, '30d': 604 };
const EXPENSES: Record<Preset, number> = { today: 15050, '7d': 80650, '30d': 318400 };
const METHOD_SHARE: { key: string; label: L; pct: number }[] = [
  { key: 'cash', label: L2('cash', 'نقد'), pct: 0.62 },
  { key: 'card', label: L2('card', 'کارڈ'), pct: 0.24 },
  { key: 'bank_transfer', label: L2('bank transfer', 'بینک ٹرانسفر'), pct: 0.12 },
  { key: 'other', label: L2('other', 'دیگر'), pct: 0.02 },
];
const HOURS = ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM'];
const HOUR_W = [0.07, 0.11, 0.14, 0.13, 0.12, 0.17, 0.15, 0.11]; // sums to 1

const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const shortDay = (iso: string, lang: 'en' | 'ur') => {
  const [, m, d] = iso.split('-');
  const en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ur = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  return `${Number(d)} ${(lang === 'ur' ? ur : en)[Number(m) - 1]}`;
};
function addDays(iso: string, n: number) { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
/** Deterministic 30-point series (seeded LCG) scaled to sum to `total`. */
function series30(total: number, lang: 'en' | 'ur'): Point[] {
  let s = 20260718;
  const raw: number[] = [];
  for (let i = 0; i < 30; i++) { s = (s * 1103515245 + 12345) % 2147483648; const r = s / 2147483648; raw.push(0.55 + r * 0.9 + (i % 7 === 5 || i % 7 === 6 ? 0.35 : 0)); }
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v, i) => ({ label: shortDay(addDays('2026-07-18', i), lang), value: Math.round((v / sum) * total) }));
}

function LineChart({ data, money }: { data: Point[]; money: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 860, H = 190, padL = 56, padR = 16, padT = 14, padB = 28;
  const max = Math.max(...data.map((d) => d.value), 1);
  const nice = Math.ceil(max / 25000) * 25000 || 25000;
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, data.length - 1);
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / nice);
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  const area = `${path} L${x(data.length - 1).toFixed(1)},${(H - padB).toFixed(1)} L${x(0).toFixed(1)},${(H - padB).toFixed(1)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * nice);
  const every = data.length > 12 ? Math.ceil(data.length / 10) : 1;
  return (
    <div style={{ position: 'relative' }}>
      <svg className="s-chart" viewBox={`0 0 ${W} ${H}`} style={{ height: "auto" }} onMouseLeave={() => setHover(null)}>
        <defs><linearGradient id="rep-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--s-primary)" stopOpacity=".22" /><stop offset="100%" stopColor="var(--s-primary)" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((tv) => <g key={tv}><line x1={padL} x2={W - padR} y1={y(tv)} y2={y(tv)} stroke="var(--s-border)" strokeDasharray="3 4" /><text x={padL - 8} y={y(tv) + 4} textAnchor="end" fontSize="10" fill="var(--s-muted)" className="num">{tv >= 1000 ? `${Math.round(tv / 1000)}k` : tv}</text></g>)}
        <path d={area} fill="url(#rep-area)" />
        <path d={path} fill="none" stroke="var(--s-primary)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(d.value)} r={hover === i ? 5 : 3.2} fill="#fff" stroke="var(--s-primary)" strokeWidth="2" />
            {i % every === 0 && <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--s-muted)">{d.label}</text>}
            <rect x={x(i) - (W - padL - padR) / Math.max(1, data.length - 1) / 2} y={0} width={(W - padL - padR) / Math.max(1, data.length - 1)} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div style={{ position: 'absolute', left: `${(x(hover) / W) * 100}%`, top: 4, transform: 'translateX(-50%)', background: 'var(--s-text)', color: '#fff', padding: '4px 8px', borderRadius: 6, fontSize: 11, whiteSpace: 'nowrap', pointerEvents: 'none' }} className="num">
          {data[hover].label}: <b>{money(data[hover].value)}</b>
        </div>)}
    </div>
  );
}

export function ReportsScreen() {
  const { lang, t, money, scene, sceneKey, onEvent } = useSim();
  const [preset, setPreset] = useState<Preset>('7d');
  const [from, setFrom] = useState(RANGES['7d'][0]);
  const [to, setTo] = useState(RANGES['7d'][1]);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    const s = scene as { preset?: Preset };
    const p = s.preset ?? '7d';
    setPreset(p); setFrom(RANGES[p][0]); setTo(RANGES[p][1]); setFlash(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  function pick(p: Preset) { setPreset(p); setFrom(RANGES[p][0]); setTo(RANGES[p][1]); onEvent?.('rep.preset'); }
  function pickCustom(f: string, tt: string) {
    setFrom(f); setTo(tt);
    const days = Math.round((new Date(tt).getTime() - new Date(f).getTime()) / 86400000) + 1;
    setPreset(days <= 1 ? 'today' : days <= 7 ? '7d' : '30d');
  }

  const rows = useMemo(() => ITEMS.map((it, i) => { const qty = QTY[preset][i]; return { item: it, qty, revenue: qty * it.price, cost: qty * it.cost, profit: qty * (it.price - it.cost) }; }).filter((r) => r.qty > 0).sort((a, b) => b.revenue - a.revenue), [preset]);
  const revenue = rows.reduce((a, r) => a + r.revenue, 0);
  const cost = rows.reduce((a, r) => a + r.cost, 0);
  const profit = revenue - cost;
  const marginPct = revenue ? (profit / revenue) * 100 : 0;
  const expenses = EXPENSES[preset];
  const net = revenue - expenses;

  const chart: Point[] = useMemo(() => {
    if (preset === 'today') return HOURS.map((h, i) => ({ label: h, value: Math.round(revenue * HOUR_W[i]) }));
    if (preset === '7d') return WEEK.map((w) => ({ label: t(w.day), value: w.total }));
    return series30(revenue, lang);
  }, [preset, revenue, lang, t]);

  const methods = METHOD_SHARE.map((m, i, arr) => ({ ...m, amount: i === arr.length - 1 ? revenue - arr.slice(0, -1).reduce((a, x) => a + Math.round(revenue * x.pct), 0) : Math.round(revenue * m.pct) }));
  const top = rows.slice(0, 5);

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <div className="s-pills" data-spot="rep.presets">
            <button className={`s-pill ${preset === '7d' ? 'active' : ''}`} onClick={() => pick('7d')}>{lang === 'ur' ? 'پچھلے 7 دن' : 'Last 7 days'}</button>
            <button className={`s-pill ${preset === 'today' ? 'active' : ''}`} onClick={() => pick('today')}>{lang === 'ur' ? 'آج' : 'Today'}</button>
            <button className={`s-pill ${preset === '30d' ? 'active' : ''}`} onClick={() => pick('30d')}>{lang === 'ur' ? 'پچھلے 30 دن' : 'Last 30 days'}</button>
          </div>
          <div className="grow" />
          <div className="s-row" data-spot="rep.range" style={{ gap: 6 }}>
            <label style={{ margin: 0 }}>{lang === 'ur' ? 'سے' : 'From'}</label>
            <input type="date" value={from} className="num" onChange={(e) => pickCustom(e.target.value, to)} style={{ width: 150 }} />
            <label style={{ margin: 0 }}>{lang === 'ur' ? 'تک' : 'To'}</label>
            <input type="date" value={to} className="num" onChange={(e) => pickCustom(from, e.target.value)} style={{ width: 150 }} />
          </div>
          <button className="s-btn" data-spot="rep.export" onClick={() => { setFlash(lang === 'ur' ? `sales-report-${from}-to-${to}.csv ڈاؤن لوڈ ہو گئی` : `sales-report-${from}-to-${to}.csv downloaded`); onEvent?.('rep.export'); window.setTimeout(() => setFlash(null), 3500); }}>{lang === 'ur' ? 'CSV ایکسپورٹ' : 'Export CSV'}</button>
        </div>
        {flash && <div className="s-alert success latin" role="status" style={{ marginBottom: 12 }}>{flash}</div>}

        <div className="s-stat-grid" data-spot="rep.stats">
          <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'فروخت (تعداد)' : 'Sales'}</div><div className="val num">{SALE_COUNT[preset]}</div></div>
          <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'آمدنی' : 'Revenue'}</div><div className="val num">{money(revenue)}</div></div>
          <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'اخراجات' : 'Expenses'}</div><div className="val num">{money(expenses)}</div></div>
          <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'خالص' : 'Net'}</div><div className={`val num ${net < 0 ? 'neg' : ''}`}>{money(net)}</div></div>
        </div>

        <div className="s-card" data-spot="rep.chart" style={{ marginBottom: 14 }}>
          <div className="s-card-h"><h3>{lang === 'ur' ? 'فروخت کا رجحان' : 'Sales trend'}</h3><span className="s-help num" style={{ margin: 0 }}>{fmtDate(from)} {lang === 'ur' ? 'تا' : 'to'} {fmtDate(to)}</span></div>
          <div style={{ padding: '10px 14px 6px' }}><LineChart data={chart} money={money} /></div>
        </div>

        <div className="s-card" data-spot="rep.profit" style={{ marginBottom: 14 }}>
          <div className="s-card-h"><h3>{lang === 'ur' ? 'منافع' : 'Profit'}</h3></div>
          <div style={{ padding: 14 }}>
            <div className="s-grid-3" style={{ marginBottom: 0 }}>
              <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'بکے ہوئے مال کی لاگت' : 'Cost of goods sold'}</div><div className="val num">{money(cost)}</div></div>
              <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'مجموعی منافع' : 'Gross profit'}</div><div className="val num">{money(profit)}</div></div>
              <div className="s-stat"><div className="lbl">{lang === 'ur' ? 'مارجن' : 'Margin'}</div><div className="val num">{marginPct.toFixed(1)}%</div></div>
            </div>
            <p className="s-help" style={{ marginTop: 12 }}>{lang === 'ur' ? 'لاگت وہ ہے جو آپ نے اس عرصے میں بکے ہوئے آئٹمز کے لیے ادا کی -- ہر فروخت کے وقت انوینٹری میں درج خرید قیمت کے مطابق۔ جو آئٹم خرید قیمت درج کرنے سے پہلے بکے، ان کی لاگت یہاں 0 دکھے گی۔' : 'Cost is what you paid for items sold in this range, based on the cost price set in Inventory at the time of each sale. Items sold before you started entering cost prices show as 0 cost here.'}</p>
            <table style={{ marginTop: 10 }} data-spot="rep.profit.table">
              <thead><tr><th>{lang === 'ur' ? 'آئٹم' : 'Item'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'تعداد' : 'Qty'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'آمدنی' : 'Revenue'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'لاگت' : 'Cost'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'منافع' : 'Profit'}</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.item.id}>
                    <td style={{ fontWeight: 600 }}>{t(r.item.name)}</td>
                    <td className="num" style={{ textAlign: 'end' }}>{r.qty}{r.item.unit ? <small className="s-muted"> {r.item.unit}</small> : ''}</td>
                    <td className="num" style={{ textAlign: 'end' }}>{money(r.revenue)}</td>
                    <td className="num" style={{ textAlign: 'end' }}>{money(r.cost)}</td>
                    <td className="num" style={{ textAlign: 'end', fontWeight: 700, color: r.profit >= 0 ? 'var(--s-success)' : 'var(--s-danger)' }}>{money(r.profit)}</td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="s-grid-2" style={{ alignItems: 'flex-start' }}>
          <div className="s-card" data-spot="rep.methods">
            <div className="s-card-h"><h3>{lang === 'ur' ? 'ادائیگی کے طریقے کے لحاظ سے' : 'By payment method'}</h3></div>
            <table>
              <thead><tr><th>{lang === 'ur' ? 'طریقہ' : 'Method'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'رقم' : 'Amount'}</th></tr></thead>
              <tbody>{methods.map((m) => <tr key={m.key}><td>{t(m.label)} <small className="s-muted num">({Math.round(m.pct * 100)}%)</small></td><td className="s-money num" style={{ textAlign: 'end' }}>{money(m.amount)}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="s-card" data-spot="rep.top">
            <div className="s-card-h"><h3>{lang === 'ur' ? 'سب سے زیادہ بکنے والے' : 'Top items'}</h3></div>
            <table>
              <thead><tr><th>{lang === 'ur' ? 'آئٹم' : 'Item'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'تعداد' : 'Qty'}</th><th style={{ textAlign: 'end' }}>{lang === 'ur' ? 'آمدنی' : 'Revenue'}</th></tr></thead>
              <tbody>{top.map((r) => <tr key={r.item.id}><td style={{ fontWeight: 600 }}>{t(r.item.name)}</td><td className="num" style={{ textAlign: 'end' }}>{r.qty}</td><td className="s-money num" style={{ textAlign: 'end' }}>{money(r.revenue)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </SimShell>
  );
}
