'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSim } from '../SimContext';
import { SimShell } from '../SimShell';
import { Ic } from '../icons';
import { WEEK, SALES, ITEMS } from '@/lib/demoData';

const NOW_MIN = 14 * 60 + 41; // sim clock 2:41 PM
const TODAY = '2026-08-16';

const KPIS = [
  { key: 'total', spot: 'dash.kpi.total', label: { en: 'Total sales', ur: 'کل فروخت' }, value: 66178, money: true, delta: 12 },
  { key: 'count', spot: 'dash.kpi.count', label: { en: 'Number of sales', ur: 'فروخت کی تعداد' }, value: 23, money: false, delta: 4 },
  { key: 'customers', spot: 'dash.kpi.customers', label: { en: 'Customers served', ur: 'گاہک نمٹائے' }, value: 9, money: false, delta: -1 },
  { key: 'avg', spot: 'dash.kpi.avg', label: { en: 'Average sale', ur: 'اوسط فروخت' }, value: 2877, money: true, delta: 8 },
];

const TOP = [
  { item: ITEMS[0], units: 1, revenue: 43999 },
  { item: ITEMS[6], units: 2, revenue: 5300 },
  { item: ITEMS[5], units: 1, revenue: 3499 },
  { item: ITEMS[2], units: 3, revenue: 3600 },
  { item: ITEMS[3], units: 8, revenue: 2400 },
];

function useCountUp(active: boolean) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!active) return;
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setP(1); return; }
    setP(0);
    let raf = 0; const t0 = performance.now(); const dur = 900;
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); setP(1 - Math.pow(1 - k, 3)); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return p;
}

export function DashboardScreen() {
  const { lang, t, money, sceneKey, navigate } = useSim();
  const ur = lang === 'ur';
  const [tick, setTick] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => { setTick((x) => x + 1); setHover(null); }, [sceneKey]);
  const p = useCountUp(tick > 0);

  const relTime = (s: { date: string; time: string }) => {
    if (s.date !== TODAY) return ur ? 'کل' : 'yesterday';
    const [h, m] = s.time.split(':').map(Number); const diff = NOW_MIN - (h * 60 + m);
    if (diff < 60) return ur ? `${diff} منٹ پہلے` : `${diff}m ago`;
    return ur ? `${Math.round(diff / 60)} گھنٹے پہلے` : `${Math.round(diff / 60)}h ago`;
  };
  const recent = useMemo(() => SALES.filter((s) => s.status === 'completed').slice(0, 5), []);
  const alerts = useMemo(() => ITEMS.filter((i) => i.stock <= i.reorder), []);

  // chart geometry
  const W = 520, H = 170, PL = 46, PR = 12, PT = 14, PB = 26;
  const max = Math.max(...WEEK.map((d) => d.total)) * 1.1;
  const xs = WEEK.map((_, i) => PL + (i * (W - PL - PR)) / (WEEK.length - 1));
  const ys = WEEK.map((d) => PT + (H - PT - PB) * (1 - d.total / max));
  const path = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  const area = `${path} L${xs[xs.length - 1]},${H - PB} L${xs[0]},${H - PB} Z`;
  const gridVals = [0, 0.25, 0.5, 0.75, 1].map((k) => k * max);

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-stat-grid" data-spot="dash.kpis">
          {KPIS.map((k) => (
            <div key={k.key} className="s-stat" data-spot={k.spot}>
              <div className="lbl">{t(k.label)}</div>
              <div className="val num">{k.money ? money(k.value * p) : Math.round(k.value * p)}</div>
              <div className={`trend ${k.delta < 0 ? 'down' : ''}`}>{k.delta >= 0 ? '↑' : '↓'} {Math.abs(k.delta)}% {ur ? 'کل کے مقابلے' : 'from yesterday'}</div>
            </div>
          ))}
        </div>

        <div className="s-grid-2">
          {/* Sales overview */}
          <div className="s-card" data-spot="dash.chart">
            <div className="s-card-h"><h3>{ur ? 'فروخت کا جائزہ' : 'Sales overview'}</h3><a href="#" onClick={(e) => { e.preventDefault(); navigate?.('reports'); }}>{ur ? 'رپورٹس دیکھیں' : 'View reports'} →</a></div>
            <div style={{ padding: '10px 12px 6px' }}>
              <div className="s-help" style={{ marginTop: 0, marginBottom: 4 }}>{ur ? 'پچھلے 7 دن — روزانہ کل فروخت' : 'Last 7 days — daily total sales'}</div>
              <svg className="s-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onMouseLeave={() => setHover(null)} style={{ direction: 'ltr' }}>
                <defs><linearGradient id="dashWash" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c2410c" stopOpacity=".28" /><stop offset="100%" stopColor="#c2410c" stopOpacity="0" /></linearGradient></defs>
                {gridVals.map((v, i) => { const y = PT + (H - PT - PB) * (1 - v / max); return (
                  <g key={i}><line x1={PL} x2={W - PR} y1={y} y2={y} stroke="#ece1d3" strokeDasharray={i ? '3 3' : undefined} /><text x={PL - 6} y={y + 3} fontSize="9" textAnchor="end" fill="#7a6852">{v >= 1000 ? `${Math.round(v / 1000)}k` : Math.round(v)}</text></g>); })}
                <path d={area} fill="url(#dashWash)" />
                <path d={path} fill="none" stroke="#c2410c" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
                {WEEK.map((d, i) => (
                  <g key={i}>
                    <text x={xs[i]} y={H - 8} fontSize="10" textAnchor="middle" fill={i === WEEK.length - 1 ? '#c2410c' : '#7a6852'} fontWeight={i === WEEK.length - 1 ? 700 : 400}>{t(d.day)}</text>
                    <circle cx={xs[i]} cy={ys[i]} r={hover === i ? 5 : 3.2} fill="#fff" stroke="#c2410c" strokeWidth="2" />
                    <rect x={xs[i] - (W - PL - PR) / 12} y={0} width={(W - PL - PR) / 6} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
                  </g>
                ))}
                {hover !== null && (() => {
                  const x = xs[hover], y = ys[hover]; const label = `${t(WEEK[hover].day)}: ${money(WEEK[hover].total)}`; const w = label.length * 6.2 + 16; const bx = Math.min(W - PR - w, Math.max(PL, x - w / 2)); const by = Math.max(2, y - 34);
                  return (<g pointerEvents="none">
                    <line x1={x} x2={x} y1={PT} y2={H - PB} stroke="#d97706" strokeDasharray="3 3" />
                    <line x1={PL} x2={W - PR} y1={y} y2={y} stroke="#d97706" strokeDasharray="3 3" />
                    <rect x={bx} y={by} width={w} height={22} rx="5" fill="#2b2013" />
                    <text x={bx + w / 2} y={by + 15} fontSize="10.5" textAnchor="middle" fill="#fff" fontWeight="600">{label}</text>
                  </g>);
                })()}
              </svg>
            </div>
          </div>

          {/* Top products */}
          <div className="s-card" data-spot="dash.top-products">
            <div className="s-card-h"><h3>{ur ? 'آج کے ٹاپ آئٹمز' : 'Top products today'}</h3><a href="#" onClick={(e) => { e.preventDefault(); navigate?.('inventory'); }}>{ur ? 'انوینٹری' : 'Inventory'} →</a></div>
            <div style={{ padding: '4px 0' }}>
              {TOP.map(({ item, units, revenue }) => (
                <div key={item.id} className="s-row" style={{ padding: '7px 14px', gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 7, background: item.color, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13, flex: '0 0 auto' }}>{t(item.name)[0]}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t(item.name)}</div>
                    <div className="s-help num" style={{ marginTop: 0 }}>{ur ? `${units} یونٹ فروخت` : `${units} unit${units === 1 ? '' : 's'} sold`}</div>
                  </div>
                  <div className="s-money num">{money(revenue)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent transactions */}
          <div className="s-card" data-spot="dash.recent">
            <div className="s-card-h"><h3>{ur ? 'حالیہ فروخت' : 'Recent transactions'}</h3><a href="#" onClick={(e) => { e.preventDefault(); navigate?.('sales-history'); }}>{ur ? 'سب دیکھیں' : 'View all'} →</a></div>
            <table>
              <tbody>
                {recent.map((s) => (
                  <tr key={s.id}>
                    <td><div style={{ fontWeight: 600, fontSize: 12 }} className="latin">{s.invoice}</div><div className="s-help" style={{ marginTop: 0 }}>{s.customer ?? (ur ? 'واک اِن گاہک' : 'Walk-in')}</div></td>
                    <td className="s-muted num" style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>{relTime(s)}</td>
                    <td className="s-money num" style={{ textAlign: 'end' }}>{money(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Inventory alerts */}
          <div className="s-card" data-spot="dash.alerts">
            <div className="s-card-h"><h3>{ur ? 'اسٹاک الرٹس' : 'Inventory alerts'} <span className="s-badge danger" style={{ marginInlineStart: 6 }}>{alerts.length}</span></h3><a href="#" onClick={(e) => { e.preventDefault(); navigate?.('inventory'); }}>{ur ? 'انوینٹری' : 'Manage stock'} →</a></div>
            {alerts.length ? (
              <table>
                <tbody>
                  {alerts.map((i) => (
                    <tr key={i.id}>
                      <td><div style={{ fontWeight: 600, fontSize: 12 }}>{t(i.name)}</div>
                        <div className="s-help num" style={{ marginTop: 0, color: i.stock === 0 ? 'var(--s-danger)' : 'var(--s-warn-text)' }}>
                          {i.stock === 0 ? (ur ? 'اسٹاک ختم' : 'Out of stock') : (ur ? `نازک: صرف ${i.stock} باقی` : `Critical: ${i.stock} left`)}
                          {' · '}{ur ? 'ری آرڈر لیول' : 'reorder at'} {i.reorder}
                        </div></td>
                      <td style={{ textAlign: 'end' }}><span className="s-badge danger">{ur ? 'دوبارہ منگوائیں' : 'Reorder'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="s-empty"><Ic.check /> {ur ? 'سب ٹھیک ہے' : 'All stocked up'}</div>}
          </div>
        </div>
      </div>
    </SimShell>
  );
}
