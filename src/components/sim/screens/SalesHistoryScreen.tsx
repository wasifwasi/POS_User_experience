'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { Ic } from '../icons';
import { SALES, BUSINESS, type Sale } from '@/lib/demoData';

type Status = 'all' | 'completed' | 'held' | 'voided';
type Ret = { date: string; qty: number; unit?: string; item: string; amount: number; reason: string };

const STATUS_L = { completed: L2('Completed', 'مکمل'), held: L2('Held', 'روکی ہوئی'), voided: L2('Voided', 'منسوخ') };
const STATUS_CLS = { completed: 'success', held: 'warn', voided: 'danger' } as const;
const METHOD_L = { cash: L2('Cash', 'نقد'), card: L2('Card', 'کارڈ'), bank_transfer: L2('Bank transfer', 'بینک ٹرانسفر'), other: L2('Other', 'دیگر') };

const PAST_RETURNS: Record<number, Ret[]> = {
  95: [{ date: '2026-08-16 11:05', qty: 2, unit: 'meter', item: 'Fabric (per meter)', amount: 1300, reason: 'damaged' }],
};

export function SalesHistoryScreen() {
  const { lang, t, money, scene, sceneKey, onEvent, navigate } = useSim();
  const ur = lang === 'ur';
  const [from, setFrom] = useState('2026-08-10');
  const [to, setTo] = useState('2026-08-16');
  const [status, setStatus] = useState<Status>('all');
  const [sales, setSales] = useState<Sale[]>(SALES);
  const [returns, setReturns] = useState<Record<number, Ret[]>>(PAST_RETURNS);
  const [openId, setOpenId] = useState<number | null>(null);
  const [checked, setChecked] = useState<Record<number, number>>({}); // line index -> qty
  const [mode, setMode] = useState<null | 'void' | 'return' | 'print'>(null);
  const [reason, setReason] = useState('');
  const [alert, setAlert] = useState<{ kind: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    const s = scene as { openId?: number; status?: Status };
    setSales(SALES); setReturns(PAST_RETURNS);
    setStatus(s.status ?? 'all'); setOpenId(s.openId ?? null);
    setChecked({}); setMode(null); setReason(''); setAlert(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const rows = useMemo(() => sales.filter((s) => s.date >= from && s.date <= to && (status === 'all' || s.status === status)), [sales, from, to, status]);
  const sale = openId != null ? sales.find((s) => s.id === openId) ?? null : null;

  function open(id: number) { setOpenId(id); setChecked({}); setMode(null); setReason(''); setAlert(null); onEvent?.('sh.view'); }
  function close() { setOpenId(null); setMode(null); }
  const remaining = (l: Sale['lines'][number]) => l.qty - (l.returned ?? 0);
  const subtotal = (s: Sale) => s.lines.reduce((a, l) => a + l.qty * l.price, 0);

  function doVoid() {
    if (!sale) return;
    setSales((all) => all.map((s) => (s.id === sale.id ? { ...s, status: 'voided' } : s)));
    setMode(null);
    setAlert({ kind: 'success', text: ur ? 'فروخت منسوخ ہو گئی۔ تمام آئٹم اسٹاک میں واپس آ گئے۔' : 'Sale voided. All items are back in stock.' });
    onEvent?.('sh.void');
  }
  function doReturn() {
    if (!sale) return;
    const entries = Object.entries(checked).filter(([, q]) => q > 0);
    if (!entries.length) { setAlert({ kind: 'danger', text: ur ? 'واپسی کے لیے کم از کم ایک آئٹم منتخب کریں۔' : 'Check at least one item to return.' }); return; }
    if (!reason.trim()) { setAlert({ kind: 'danger', text: ur ? 'واپسی کی وجہ لکھیں۔' : 'Please give a reason for the return.' }); return; }
    let refund = 0; const newRets: Ret[] = [];
    const lines = sale.lines.map((l, i) => { const q = checked[i] ?? 0; if (!q) return l; refund += q * l.price; newRets.push({ date: '2026-08-16 14:41', qty: q, unit: l.unit, item: t(l.item), amount: q * l.price, reason: reason.trim() }); return { ...l, returned: (l.returned ?? 0) + q }; });
    setSales((all) => all.map((s) => (s.id === sale.id ? { ...s, lines } : s)));
    setReturns((r) => ({ ...r, [sale.id]: [...(r[sale.id] ?? []), ...newRets] }));
    setChecked({}); setMode(null); setReason('');
    setAlert({ kind: 'success', text: ur ? `واپسی ہو گئی۔ ${money(refund)} واپس کیے، آئٹم اسٹاک میں واپس۔` : `Returned. ${money(refund)} refunded, items back in stock.` });
    onEvent?.('sh.return');
  }

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-card" style={{ marginBottom: 12 }}>
          <div className="s-toolbar" data-spot="sh.filters" style={{ margin: 0, padding: '10px 14px' }}>
            <div className="s-row" style={{ gap: 6 }}><label style={{ margin: 0 }}>{ur ? 'سے' : 'From'}</label><input type="date" className="num" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
            <div className="s-row" style={{ gap: 6 }}><label style={{ margin: 0 }}>{ur ? 'تک' : 'To'}</label><input type="date" className="num" value={to} onChange={(e) => setTo(e.target.value)} /></div>
            <div className="s-row" style={{ gap: 6 }} data-spot="sh.status"><label style={{ margin: 0 }}>{ur ? 'حالت' : 'Status'}</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                <option value="all">{ur ? 'تمام' : 'All statuses'}</option>
                <option value="completed">{ur ? 'مکمل' : 'Completed'}</option>
                <option value="held">{ur ? 'روکی ہوئی' : 'Held'}</option>
                <option value="voided">{ur ? 'منسوخ' : 'Voided'}</option>
              </select></div>
            <div className="grow" />
            <span className="s-help num" style={{ margin: 0 }}>{ur ? `${rows.length} فروخت` : `${rows.length} sale${rows.length === 1 ? '' : 's'}`}</span>
          </div>
        </div>

        <div className="s-card">
          <table data-spot="sh.table">
            <thead><tr><th>{ur ? 'انوائس' : 'Invoice'}</th><th>{ur ? 'تاریخ اور وقت' : 'Date & time'}</th><th>{ur ? 'گاہک' : 'Customer'}</th><th>{ur ? 'حالت' : 'Status'}</th><th style={{ textAlign: 'end' }}>{ur ? 'کل' : 'Total'}</th><th /></tr></thead>
            <tbody>
              {rows.map((s, i) => (
                <tr key={s.id}>
                  <td className="latin" style={{ fontWeight: 600 }}>{s.invoice}</td>
                  <td className="num s-muted">{s.date} · {s.time}</td>
                  <td>{s.customer ?? <span className="s-muted">{ur ? 'واک اِن' : 'Walk-in'}</span>}</td>
                  <td><span className={`s-badge ${STATUS_CLS[s.status]}`}>{t(STATUS_L[s.status])}</span></td>
                  <td className="s-money num" style={{ textAlign: 'end' }}>{money(s.total)}</td>
                  <td style={{ textAlign: 'end' }}><button className="s-btn sm" data-spot={i === 0 ? 'sh.view' : undefined} onClick={() => open(s.id)}>{ur ? 'دیکھیں' : 'View'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="s-empty">{ur ? 'اس فلٹر میں کوئی فروخت نہیں ملی۔' : 'No sales found for this filter.'}</div>}
        </div>
      </div>

      {sale && (
        <div className="s-modal-bg"><div className="s-modal wide" data-spot="sh.modal">
          <div className="s-modal-h">
            <div><h2 className="latin" style={{ display: 'inline' }}>{sale.invoice}</h2> <span className={`s-badge ${STATUS_CLS[sale.status]}`} style={{ marginInlineStart: 8 }}>{t(STATUS_L[sale.status])}</span>
              <div className="s-help num" style={{ marginTop: 2 }}>{sale.date} {sale.time} · {sale.customer ?? (ur ? 'واک اِن گاہک' : 'Walk-in Customer')} · {t(METHOD_L[sale.method])}</div></div>
            <button className="s-x" onClick={close} aria-label="Close">✕</button>
          </div>
          <div className="s-modal-b">
            <table data-spot="sh.modal.lines">
              <thead><tr>
                {sale.status === 'completed' && <th style={{ width: 30 }}>{ur ? 'واپسی' : 'Return'}</th>}
                <th>{ur ? 'آئٹم' : 'Item'}</th><th>{ur ? 'فروخت' : 'Sold'}</th><th>{ur ? 'واپس' : 'Returned'}</th>
                {sale.status === 'completed' && <th>{ur ? 'واپسی تعداد' : 'Return qty'}</th>}
                <th style={{ textAlign: 'end' }}>{ur ? 'کل' : 'Total'}</th>
              </tr></thead>
              <tbody>
                {sale.lines.map((l, i) => { const rem = remaining(l); const on = (checked[i] ?? 0) > 0; return (
                  <tr key={i}>
                    {sale.status === 'completed' && <td><input type="checkbox" disabled={rem <= 0} checked={on} onChange={(e) => setChecked((c) => ({ ...c, [i]: e.target.checked ? rem : 0 }))} aria-label="Return this line" /></td>}
                    <td style={{ fontWeight: 600 }}>{t(l.item)}<div className="s-help num" style={{ marginTop: 0 }}>{money(l.price)} {ur ? 'فی' : 'each'}</div></td>
                    <td className="num">{l.qty}{l.unit ? ` ${l.unit}` : ''}</td>
                    <td className="num">{l.returned ? <span className="s-badge warn">{l.returned}{l.unit ? ` ${l.unit}` : ''}</span> : <span className="s-muted">—</span>}</td>
                    {sale.status === 'completed' && <td>{on ? <span className="s-row" style={{ gap: 4 }}><input type="number" className="num" min={1} max={rem} value={checked[i]} onChange={(e) => setChecked((c) => ({ ...c, [i]: Math.max(0, Math.min(rem, Number(e.target.value))) }))} style={{ width: 62, padding: '3px 6px' }} /><small className="s-muted num">/ {rem}</small></span> : <span className="s-help num" style={{ margin: 0 }}>{rem > 0 ? (ur ? `${rem} باقی` : `${rem} left`) : (ur ? 'سب واپس' : 'all returned')}</span>}</td>}
                    <td className="s-money num" style={{ textAlign: 'end' }}>{money(l.qty * l.price)}</td>
                  </tr>); })}
              </tbody>
            </table>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 14, marginTop: 12 }}>
              <div>
                {(returns[sale.id]?.length ?? 0) > 0 && (
                  <div style={{ background: 'var(--s-warn-soft)', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--s-warn-text)', marginBottom: 4 }}>{ur ? 'اس فروخت پر پچھلی واپسیاں:' : 'Past returns on this sale:'}</div>
                    {returns[sale.id].map((r, i) => <div key={i} style={{ fontSize: 12 }}><span className="num">{r.qty}{r.unit ? ` ${r.unit}` : ''}</span> {r.item} — <b className="num">{money(r.amount)}</b> · {ur ? 'وجہ' : 'reason'}: “{r.reason}” <span className="s-muted num">({r.date})</span></div>)}
                  </div>
                )}
                {sale.status === 'held' && <div className="s-alert warn" style={{ marginTop: 8 }}>{ur ? 'یہ فروخت روکی ہوئی ہے — ادائیگی نہیں ہوئی۔ رجسٹر میں دوبارہ کھولیں۔' : 'This sale is on hold — no payment taken yet. Resume it in the register.'}</div>}
              </div>
              <div className="s-kv" style={{ gridTemplateColumns: '1fr auto', background: '#fdfaf6', padding: 10, borderRadius: 8 }}>
                <dt>{ur ? 'ذیلی کل' : 'Subtotal'}</dt><dd className="num">{money(subtotal(sale))}</dd>
                <dt>{ur ? 'ٹیکس' : 'Tax'}</dt><dd className="num">{money(sale.total - subtotal(sale))}</dd>
                <dt style={{ fontWeight: 700, color: 'var(--s-text)' }}>{ur ? 'کل' : 'Total'}</dt><dd className="num" style={{ fontWeight: 800 }}>{money(sale.total)}</dd>
                <dt>{ur ? 'ادا شدہ' : 'Paid'}</dt><dd className="num" style={{ color: sale.paid < sale.total && sale.status === 'completed' ? 'var(--s-danger)' : undefined }}>{money(sale.paid)}{sale.paid < sale.total && sale.status === 'completed' && <small> ({ur ? 'ادھار' : 'udhaar'} {money(sale.total - sale.paid)})</small>}</dd>
              </div>
            </div>

            {mode === 'void' && (
              <div className="s-alert danger" style={{ marginTop: 12 }} role="alertdialog">
                <b>{ur ? 'اس سے تمام آئٹم اسٹاک میں واپس چلے جائیں گے اور یہ واپس نہیں ہو سکتا۔ منسوخ کریں؟' : 'This puts all items back in stock and cannot be undone. Void?'}</b>
                <div className="s-row" style={{ marginTop: 8 }}><button className="s-btn danger sm" onClick={doVoid}>{ur ? 'ہاں، منسوخ کریں' : 'Yes, void'}</button><button className="s-btn sm" onClick={() => setMode(null)}>{ur ? 'نہیں' : 'No'}</button></div>
              </div>
            )}
            {mode === 'return' && (
              <div className="s-alert warn" style={{ marginTop: 12 }}>
                <label style={{ marginTop: 0, color: 'var(--s-warn-text)' }}>{ur ? 'واپسی کی وجہ' : 'Reason for return'}</label>
                <div className="s-row"><input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={ur ? 'مثلاً: خراب، غلط سائز' : 'e.g. damaged, wrong size'} autoFocus />
                  <button className="s-btn primary sm" onClick={doReturn}>{ur ? 'تصدیق' : 'Confirm return'}</button><button className="s-btn sm" onClick={() => setMode(null)}>{ur ? 'منسوخ' : 'Cancel'}</button></div>
                <div className="s-help">{ur ? `${Object.values(checked).filter((q) => q > 0).length} آئٹم منتخب` : `${Object.values(checked).filter((q) => q > 0).length} line${Object.values(checked).filter((q) => q > 0).length === 1 ? '' : 's'} checked`}</div>
              </div>
            )}
            {mode === 'print' && (
              <div style={{ marginTop: 12 }}>
                <div className="s-receipt latin" style={{ direction: 'ltr' }}>
                  <div className="c"><b>{BUSINESS.name}</b><br />{BUSINESS.tagline.en}<br />{BUSINESS.phone}</div><hr />
                  <div>{sale.invoice}<br />{sale.date} {sale.time}<br />Customer: {sale.customer ?? 'Walk-in'}</div><hr />
                  <table><tbody>{sale.lines.map((l, i) => <tr key={i}><td>{l.item.en} × {l.qty}</td><td style={{ textAlign: 'right' }}>{(l.qty * l.price).toLocaleString()}</td></tr>)}</tbody></table><hr />
                  <table><tbody><tr><td>Subtotal</td><td style={{ textAlign: 'right' }}>{subtotal(sale).toLocaleString()}</td></tr><tr><td><b>TOTAL</b></td><td style={{ textAlign: 'right' }}><b>Rs {sale.total.toLocaleString()}</b></td></tr><tr><td>Paid ({sale.method})</td><td style={{ textAlign: 'right' }}>{sale.paid.toLocaleString()}</td></tr></tbody></table><hr />
                  <div className="c">Thank you! · Powered by Yarstack Ledger</div>
                </div>
                <div className="s-help" style={{ textAlign: 'center', marginTop: 6 }}>{ur ? 'رسید تھرمل پرنٹر پر بھیج دی گئی' : 'Sent to the thermal printer'}</div>
              </div>
            )}
            {alert && <div className={`s-alert ${alert.kind}`} style={{ marginTop: 12 }} role="status">{alert.kind === 'success' && <Ic.check />} {alert.text}</div>}
          </div>
          <div className="s-modal-f" style={{ justifyContent: 'space-between' }}>
            <div className="s-row" style={{ gap: 6 }}>
              <button className="s-btn" data-spot="sh.print" onClick={() => setMode(mode === 'print' ? null : 'print')}><Ic.print /> {ur ? 'رسید پرنٹ' : 'Print receipt'}</button>
              {sale.status === 'held' && <button className="s-btn primary" onClick={() => { navigate?.('pos'); onEvent?.('sh.resume'); }}><Ic.pos /> {ur ? 'فروخت دوبارہ کھولیں' : 'Resume sale'}</button>}
              {sale.status !== 'voided' && <button className="s-btn danger" data-spot="sh.void" onClick={() => setMode(mode === 'void' ? null : 'void')}>{ur ? 'پوری فروخت منسوخ' : 'Void whole sale'}</button>}
              {sale.status === 'completed' && <button className="s-btn" data-spot="sh.return" onClick={() => { if (!Object.values(checked).some((q) => q > 0)) { setAlert({ kind: 'danger', text: ur ? 'واپسی کے لیے کم از کم ایک آئٹم منتخب کریں۔' : 'Check at least one item to return.' }); return; } setAlert(null); setMode(mode === 'return' ? null : 'return'); }}>{ur ? 'منتخب آئٹم واپس' : 'Return checked items'}</button>}
            </div>
            <button className="s-btn" onClick={close}>{ur ? 'بند کریں' : 'Close'}</button>
          </div>
        </div></div>
      )}
    </SimShell>
  );
}
