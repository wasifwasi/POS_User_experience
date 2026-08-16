'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSim, L2 } from '../SimContext';
import { SimShell } from '../SimShell';
import { Ic } from '../icons';
import { ITEMS, CATEGORIES, CUSTOMERS, WALK_IN, BUSINESS, type Item } from '@/lib/demoData';

type Line = { key: string; itemId: number | null; name: string; qty: number; price: number; discount: number; unit?: string; variant?: string; serial?: string };
type PayRow = { method: 'cash' | 'card' | 'bank_transfer' | 'other'; amount: number };
type Modal = null | { kind: 'pay' } | { kind: 'done'; invoice: string; change: number; credit: number; total: number; lines: Line[]; paid: number } | { kind: 'variant'; item: Item } | { kind: 'serial'; item: Item } | { kind: 'custom' };

const METHOD_LABEL = { cash: L2('Cash', 'نقد'), card: L2('Card', 'کارڈ'), bank_transfer: L2('Bank transfer', 'بینک ٹرانسفر'), other: L2('Other', 'دیگر') };
const TAX = 0; // shop default rate for demo (prices tax-inclusive)

let seq = 8;
function newLine(item: Item, extra: Partial<Line> = {}): Line {
  return { key: Math.random().toString(36).slice(2), itemId: item.id, name: '', qty: 1, price: item.price, discount: 0, unit: item.unit, ...extra };
}

export function PosScreen() {
  const { t, lang, can, money, scene, sceneKey, user, onEvent } = useSim();
  const [cart, setCart] = useState<Line[]>([]);
  const [customer, setCustomer] = useState<number>(0);
  const [category, setCategory] = useState<number>(0);
  const [search, setSearch] = useState('');
  const [received, setReceived] = useState<number | ''>('');
  const [modal, setModal] = useState<Modal>(null);
  const [payRows, setPayRows] = useState<PayRow[]>([{ method: 'cash', amount: 0 }]);
  const [taxOverride, setTaxOverride] = useState<number | ''>('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [held, setHeld] = useState(1);
  const [flash, setFlash] = useState<string | null>(null);
  const [quick, setQuick] = useState('');
  const [custom, setCustom] = useState({ name: '', price: '', qty: '1', save: false });

  // apply scene presets whenever the step changes
  useEffect(() => {
    const s = scene as { cart?: { itemId: number; qty?: number; discount?: number; price?: number; variant?: string; serial?: string }[]; customerId?: number; modal?: string; received?: number; payRows?: PayRow[]; taxOverride?: number; showReceipt?: boolean; category?: number; search?: string };
    const lines: Line[] = (s.cart ?? []).map((c) => { const it = ITEMS.find((i) => i.id === c.itemId)!; return newLine(it, { qty: c.qty ?? 1, discount: c.discount ?? 0, price: c.price ?? it.price, variant: c.variant, serial: c.serial }); });
    setCart(lines);
    setCustomer(s.customerId ?? 0);
    setCategory(s.category ?? 0);
    setSearch(s.search ?? '');
    setReceived(s.received ?? '');
    setTaxOverride(s.taxOverride ?? '');
    setShowReceipt(!!s.showReceipt);
    setFlash(null); setQuick('');
    const total = lines.reduce((a, l) => a + l.qty * l.price - l.discount, 0);
    setPayRows(s.payRows ?? [{ method: 'cash', amount: total }]);
    if (s.modal === 'pay') setModal({ kind: 'pay' });
    else if (s.modal === 'done') setModal({ kind: 'done', invoice: 'INV-20260816-0008', change: 0, credit: 0, total, lines, paid: total });
    else if (s.modal === 'variant') setModal({ kind: 'variant', item: ITEMS[6] });
    else if (s.modal === 'serial') setModal({ kind: 'serial', item: ITEMS[0] });
    else if (s.modal === 'custom') setModal({ kind: 'custom' });
    else setModal(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const items = useMemo(() => ITEMS.filter((i) => (!category || i.category === category) && (!search || t(i.name).toLowerCase().includes(search.toLowerCase()) || i.sku.toLowerCase().includes(search.toLowerCase()) || i.barcode.includes(search))), [category, search, t]);
  const subtotal = cart.reduce((a, l) => a + l.qty * l.price, 0);
  const discount = cart.reduce((a, l) => a + l.discount, 0);
  const taxRate = taxOverride === '' ? TAX : Number(taxOverride);
  const tax = Math.round((subtotal - discount) * taxRate / 100);
  const total = subtotal - discount + tax;
  const cust = customer ? CUSTOMERS.find((c) => c.id === customer)! : WALK_IN;
  const tendered = payRows.reduce((a, r) => a + (Number(r.amount) || 0), 0);
  const balance = total - tendered;

  const say = (m: string) => { setFlash(m); window.setTimeout(() => setFlash(null), 2200); };

  function addItem(item: Item) {
    if (item.hasVariants) return setModal({ kind: 'variant', item });
    if (item.trackSerials) return setModal({ kind: 'serial', item });
    setCart((c) => { const ex = c.find((l) => l.itemId === item.id && !l.variant && !l.serial); if (ex) return c.map((l) => (l === ex ? { ...l, qty: l.qty + 1 } : l)); return [...c, newLine(item)]; });
    onEvent?.('pos.add');
  }
  function scan(code: string) {
    const it = ITEMS.find((i) => i.barcode === code || i.sku.toLowerCase() === code.toLowerCase() || i.serials?.some((s) => s.serial === code));
    if (it) { const serial = it.serials?.find((s) => s.serial === code)?.serial; if (serial) setCart((c) => [...c, newLine(it, { serial })]); else addItem(it); setSearch(''); say(lang === 'ur' ? `${t(it.name)} شامل ہو گیا` : `Added ${t(it.name)}`); }
  }
  function upd(key: string, patch: Partial<Line>) { setCart((c) => c.map((l) => (l.key === key ? { ...l, ...patch } : l))); }
  function remove(key: string) { setCart((c) => c.filter((l) => l.key !== key)); }
  function openPay() { if (!cart.length) return; setPayRows([{ method: 'cash', amount: received === '' ? total : Number(received) }]); setModal({ kind: 'pay' }); onEvent?.('pos.charge'); }
  function complete() {
    const shortfall = Math.max(0, balance);
    if (shortfall > 0 && (customer === 0 || !can('credit_sales'))) return;
    seq += 1;
    setModal({ kind: 'done', invoice: `INV-20260816-${String(seq).padStart(4, '0')}`, change: Math.max(0, -balance), credit: shortfall, total, lines: cart, paid: tendered });
    setShowReceipt(false); onEvent?.('pos.complete');
  }
  function newSale() { setCart([]); setCustomer(0); setReceived(''); setModal(null); setTaxOverride(''); setShowReceipt(false); }
  function hold() { if (!cart.length) return; setHeld((h) => h + 1); newSale(); say(lang === 'ur' ? 'فروخت روک دی گئی — بعد میں دوبارہ کھولیں' : 'Sale held — resume it later from Sales History'); onEvent?.('pos.hold'); }

  // keyboard shortcuts (F4 charge, F5 hold, F9 cancel) inside the sim
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'F4') { e.preventDefault(); openPay(); } if (e.key === 'F5') { e.preventDefault(); hold(); } if (e.key === 'F9') { e.preventDefault(); newSale(); } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });

  const lineName = (l: Line) => (l.itemId ? t(ITEMS.find((i) => i.id === l.itemId)!.name) : l.name) + (l.variant ? ` — ${l.variant}` : '') + (l.serial ? ` · ${l.serial.slice(-6)}` : '');

  return (
    <SimShell>
      <div className="s-content tight" style={{ display: 'grid', gridTemplateColumns: '1fr 450px', gap: 12, height: 'calc(100% - 54px)' }}>
        {/* Catalog */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
          <div className="s-row">
            <div style={{ position: 'relative', flex: 1 }} data-spot="pos.scan">
              <span style={{ position: 'absolute', insetInlineStart: 10, top: 9, color: 'var(--s-muted)' }}><Ic.scan /></span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') scan(search); }}
                placeholder={lang === 'ur' ? 'بارکوڈ/IMEI اسکین کریں یا نام لکھیں، پھر Enter دبائیں...' : 'Scan barcode/IMEI or search item name, then press Enter...'}
                style={{ paddingInlineStart: 32 }} className="latin" />
            </div>
            {can('price_override') && <button className="s-btn" data-spot="pos.custom-item" onClick={() => setModal({ kind: 'custom' })}>+ {lang === 'ur' ? 'حسبِ ضرورت آئٹم' : 'Custom Item'}</button>}
          </div>
          <div className="s-pills" data-spot="pos.categories">
            <button className={`s-pill ${!category ? 'active' : ''}`} onClick={() => setCategory(0)}>{lang === 'ur' ? 'تمام اشیاء' : 'All Items'}</button>
            {CATEGORIES.map((c) => <button key={c.id} className={`s-pill ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>{t(c.name)}</button>)}
          </div>
          <div style={{ overflow: 'auto', flex: 1, paddingBottom: 6 }}>
            <div className="s-tiles" data-spot="pos.grid">
              {items.map((it) => (
                <button key={it.id} className="s-tile" data-spot={`pos.tile.${it.id}`} onClick={() => addItem(it)} aria-label={t(it.name)}>
                  <div className="ph" style={{ background: it.color }}>{t(it.name)[0]}</div>
                  <div className="nm">{t(it.name)}{it.hasVariants && <span className="tag">{lang === 'ur' ? 'ورائٹی' : 'variants'}</span>}{it.trackSerials && <span className="tag">IMEI</span>}</div>
                  <div className="pr num">{money(it.price)}</div>
                  <div className={`st num ${it.stock <= it.reorder ? 'low' : ''}`}>{lang === 'ur' ? 'اسٹاک' : 'Stock'}: {it.stock}{it.unit ? ` ${it.unit}` : ''}</div>
                </button>
              ))}
              {!items.length && <div className="s-empty">{lang === 'ur' ? 'کچھ نہیں ملا۔' : 'Nothing found.'}</div>}
            </div>
          </div>
          {flash && <div className="s-alert success" role="status">{flash}</div>}
        </section>

        {/* Cart */}
        <section className="s-card" data-spot="pos.cart" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--s-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div data-spot="pos.customer">
              <label style={{ margin: 0 }}>{lang === 'ur' ? 'گاہک' : 'Customer'}</label>
              <select value={customer} onChange={(e) => setCustomer(Number(e.target.value))}>
                <option value={0}>{lang === 'ur' ? 'واک اِن گاہک' : 'Walk-in Customer'}</option>
                {CUSTOMERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div data-spot="pos.cashier">
              <label style={{ margin: 0 }}>{lang === 'ur' ? 'کیشیئر' : 'Cashier'}</label>
              <input type="text" readOnly value={user.name} style={{ background: '#faf6f0' }} />
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table>
              <thead><tr><th>#</th><th>{lang === 'ur' ? 'آئٹم' : 'Item'}</th><th>{lang === 'ur' ? 'تعداد' : 'Qty'}</th><th>{lang === 'ur' ? 'قیمت' : 'Price'}</th><th>{lang === 'ur' ? 'رعایت' : 'Disc.'}</th><th>{lang === 'ur' ? 'کل' : 'Total'}</th><th /></tr></thead>
              <tbody>
                {cart.map((l, i) => (
                  <tr key={l.key}>
                    <td className="s-muted num">{i + 1}</td>
                    <td style={{ fontWeight: 600, fontSize: 12 }}>{lineName(l)}</td>
                    <td data-spot={i === 0 ? 'pos.cart-row.qty' : undefined}>
                      {l.serial ? <span className="num">1</span> : (
                        <span className="s-row" style={{ gap: 3 }}>
                          <button className="s-btn sm" style={{ padding: '1px 6px' }} onClick={() => upd(l.key, { qty: Math.max(0.5, l.qty - 1) })}>−</button>
                          <input type="number" value={l.qty} step="0.5" onChange={(e) => upd(l.key, { qty: Number(e.target.value) })} style={{ width: 46, padding: '3px 4px', textAlign: 'center' }} className="num" />
                          <button className="s-btn sm" style={{ padding: '1px 6px' }} onClick={() => upd(l.key, { qty: l.qty + 1 })}>+</button>
                          {l.unit && <small className="s-muted">{l.unit}</small>}
                        </span>)}
                    </td>
                    <td data-spot={i === 0 ? 'pos.cart-row.price' : undefined}>{can('price_override') ? <input type="number" value={l.price} onChange={(e) => upd(l.key, { price: Number(e.target.value) })} style={{ width: 70, padding: '3px 5px' }} className="num" /> : <span className="num">{l.price.toLocaleString()}</span>}</td>
                    <td data-spot={i === 0 ? 'pos.cart-row.discount' : undefined}>{can('discount') ? <input type="number" value={l.discount} onChange={(e) => upd(l.key, { discount: Number(e.target.value) })} style={{ width: 58, padding: '3px 5px' }} className="num" /> : <span className="num">{l.discount}</span>}</td>
                    <td className="s-money num">{(l.qty * l.price - l.discount).toLocaleString()}</td>
                    <td><button className="s-x" onClick={() => remove(l.key)} aria-label="Remove">✕</button></td>
                  </tr>
                ))}
                <tr data-spot="pos.quick-add">
                  <td className="s-muted">+</td>
                  <td colSpan={5}><input type="text" value={quick} onChange={(e) => setQuick(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { const it = ITEMS.find((i) => quick && t(i.name).toLowerCase().startsWith(quick.toLowerCase())); if (it) { addItem(it); setQuick(''); } } }}
                    placeholder={lang === 'ur' ? 'آئٹم کا نام لکھیں اور Enter دبائیں…' : 'Type an item name and press Enter…'} style={{ padding: '5px 8px', fontSize: 12 }} /></td>
                  <td />
                </tr>
              </tbody>
            </table>
            {!cart.length && <div className="s-empty">{lang === 'ur' ? 'کارٹ خالی ہے۔ کوئی آئٹم اسکین کریں یا ٹیپ کریں۔' : 'Cart is empty. Scan or tap an item.'}</div>}
          </div>
          <div style={{ borderTop: '1px solid var(--s-border)', padding: '10px 12px', background: '#fdfaf6' }} data-spot="pos.totals">
            <div className="s-row" style={{ justifyContent: 'space-between', fontSize: 12 }}><span className="s-muted">{lang === 'ur' ? 'اشیاء' : 'Items'}</span><span className="num">{cart.reduce((a, l) => a + l.qty, 0)}</span></div>
            <div className="s-row" style={{ justifyContent: 'space-between', fontSize: 12 }}><span className="s-muted">{lang === 'ur' ? 'ذیلی کل' : 'Subtotal'}</span><span className="num">{money(subtotal)}</span></div>
            <div className="s-row" style={{ justifyContent: 'space-between', fontSize: 12 }}><span className="s-muted">{lang === 'ur' ? 'رعایت' : 'Discount'}</span><span className="num">− {money(discount)}</span></div>
            <div className="s-row" style={{ justifyContent: 'space-between', fontSize: 12 }}><span className="s-muted">{lang === 'ur' ? 'ٹیکس' : 'Tax'}</span><span className="num">{money(tax)}</span></div>
            <div className="s-row" style={{ justifyContent: 'space-between', fontSize: 17, fontWeight: 800, marginTop: 4 }}><span>{lang === 'ur' ? 'کل رقم' : 'Grand Total'}</span><span className="num">{money(total)}</span></div>
            <div className="s-row" style={{ marginTop: 8, gap: 8 }} data-spot="pos.received">
              <label style={{ margin: 0, whiteSpace: 'nowrap' }}>{lang === 'ur' ? 'وصول شدہ رقم' : 'Amount received'}</label>
              <input type="number" value={received} onChange={(e) => setReceived(e.target.value === '' ? '' : Number(e.target.value))} placeholder="0" style={{ width: 110, padding: '5px 8px' }} className="num" />
              <span data-spot="pos.change" className="num" style={{ fontWeight: 700, color: received !== '' && Number(received) < total ? 'var(--s-danger)' : 'var(--s-success)', fontSize: 12 }}>
                {received === '' ? '' : Number(received) >= total ? `${lang === 'ur' ? 'بقایا واپسی' : 'Change'}: ${money(Number(received) - total)}` : `${lang === 'ur' ? 'باقی' : 'Remaining'}: ${money(total - Number(received))}`}
              </span>
            </div>
            <div className="s-row" style={{ marginTop: 10 }} data-spot="pos.actions">
              <button className="s-btn" data-spot="pos.cancel" onClick={newSale}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}<span className="s-kbd">F9</span></button>
              <button className="s-btn" data-spot="pos.hold" onClick={hold}>{lang === 'ur' ? 'روکیں' : 'Hold'}<span className="s-kbd">F5</span></button>
              <button className="s-btn primary lg" style={{ flex: 1 }} data-spot="pos.charge" onClick={openPay} disabled={!cart.length}>{lang === 'ur' ? 'چارج کریں' : 'Charge'} · <span className="num">{money(total)}</span><span className="s-kbd">F4</span></button>
            </div>
            {held > 1 && <div className="s-help" style={{ marginTop: 6 }}>{lang === 'ur' ? `${held - 1} روکی ہوئی فروخت` : `${held - 1} held sale${held > 2 ? 's' : ''}`}</div>}
          </div>
        </section>
      </div>

      {/* ── modals ── */}
      {modal?.kind === 'variant' && (
        <div className="s-modal-bg"><div className="s-modal narrow" data-spot="pos.variant-modal">
          <div className="s-modal-h"><h2>{t(modal.item.name)} — {lang === 'ur' ? 'ورائٹی چنیں' : 'Choose a variant'}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b s-tiles">
            {modal.item.variants!.map((v) => <button key={v.id} className="s-tile" onClick={() => { setCart((c) => [...c, newLine(modal.item, { variant: v.name, price: v.price })]); setModal(null); }}><div className="nm">{v.name}</div><div className="pr num">{money(v.price)}</div><div className="st num">{lang === 'ur' ? 'اسٹاک' : 'Stock'}: {v.stock}</div></button>)}
          </div>
        </div></div>
      )}
      {modal?.kind === 'serial' && (
        <div className="s-modal-bg"><div className="s-modal narrow" data-spot="pos.serial-modal">
          <div className="s-modal-h"><h2>{t(modal.item.name)} — {lang === 'ur' ? 'سیریل / IMEI چنیں' : 'Pick a serial / IMEI'}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            {modal.item.serials!.filter((s) => s.status === 'in_stock').map((s) => <button key={s.serial} className="s-btn latin" style={{ width: '100%', justifyContent: 'space-between', marginBottom: 6 }} onClick={() => { setCart((c) => [...c, newLine(modal.item, { serial: s.serial })]); setModal(null); }}><span>{s.serial}</span><span className="s-badge success">in stock</span></button>)}
            <label>{lang === 'ur' ? 'یا سیریل/IMEI براہِ راست لکھیں' : 'Or type a serial/IMEI directly'}</label>
            <input type="text" className="latin" placeholder="35…" onKeyDown={(e) => { if (e.key === 'Enter') { setCart((c) => [...c, newLine(modal.item, { serial: (e.target as HTMLInputElement).value || '35XXXXXXXXXXXXX' })]); setModal(null); } }} />
            <div className="s-help">{lang === 'ur' ? 'نیا سیریل خود بخود رجسٹر ہو کر فروخت ہو جائے گا۔' : 'An unregistered serial is auto-registered when sold.'}</div>
          </div>
        </div></div>
      )}
      {modal?.kind === 'custom' && (
        <div className="s-modal-bg"><div className="s-modal narrow" data-spot="pos.custom-modal">
          <div className="s-modal-h"><h2>{lang === 'ur' ? 'حسبِ ضرورت آئٹم' : 'Custom item'}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            <label>{lang === 'ur' ? 'آئٹم کا نام' : 'Item name'}</label><input type="text" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder={lang === 'ur' ? 'مثلاً: مرمت سروس' : 'e.g. Repair service'} />
            <div className="s-form-2"><div><label>{lang === 'ur' ? 'قیمت' : 'Price'}</label><input type="number" value={custom.price} onChange={(e) => setCustom({ ...custom, price: e.target.value })} className="num" /></div><div><label>{lang === 'ur' ? 'تعداد' : 'Quantity'}</label><input type="number" value={custom.qty} onChange={(e) => setCustom({ ...custom, qty: e.target.value })} className="num" /></div></div>
            {can('inventory') && <label className="s-check" style={{ marginTop: 10 }}><input type="checkbox" checked={custom.save} onChange={(e) => setCustom({ ...custom, save: e.target.checked })} /><span>{lang === 'ur' ? 'کیٹلاگ میں بھی محفوظ کریں (تاکہ دوبارہ بیچا جا سکے)' : 'Also save as a catalog product (so it can be sold again later)'}</span></label>}
          </div>
          <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={() => { if (!custom.name) return; setCart((c) => [...c, { key: Math.random().toString(36).slice(2), itemId: null, name: custom.name, qty: Number(custom.qty) || 1, price: Number(custom.price) || 0, discount: 0 }]); setModal(null); setCustom({ name: '', price: '', qty: '1', save: false }); }}>{lang === 'ur' ? 'کارٹ میں شامل کریں' : 'Add to cart'}</button></div>
        </div></div>
      )}
      {modal?.kind === 'pay' && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="pos.pay-modal">
          <div className="s-modal-h"><h2>{lang === 'ur' ? 'ادائیگی لیں' : 'Take payment'}</h2><button className="s-x" onClick={() => setModal(null)}>✕</button></div>
          <div className="s-modal-b">
            {can('tax_override') && <div data-spot="pos.pay.tax-override"><label>{lang === 'ur' ? 'اس فروخت کے لیے ٹیکس کی شرح بدلیں (%)' : 'Override tax rate for this sale (%)'}</label><input type="number" value={taxOverride} onChange={(e) => setTaxOverride(e.target.value === '' ? '' : Number(e.target.value))} placeholder={lang === 'ur' ? 'خالی = دکان کی شرح' : 'blank = shop rate'} className="num" style={{ width: 160 }} /></div>}
            <div className="s-kv" style={{ margin: '12px 0', background: '#fdfaf6', padding: 10, borderRadius: 8 }}>
              <dt>{lang === 'ur' ? 'ذیلی کل' : 'Subtotal'}</dt><dd className="num">{money(subtotal)}</dd>
              <dt>{lang === 'ur' ? 'رعایت' : 'Discount'}</dt><dd className="num">− {money(discount)}</dd>
              <dt>{lang === 'ur' ? 'ٹیکس' : 'Tax'}{taxOverride !== '' && ` (${lang === 'ur' ? 'تبدیل شدہ' : 'overridden'})`}</dt><dd className="num">{money(tax)}</dd>
              <dt style={{ fontWeight: 700, color: 'var(--s-text)' }}>{lang === 'ur' ? 'کل واجب' : 'Total due'}</dt><dd className="num" style={{ fontWeight: 800, fontSize: 16 }}>{money(total)}</dd>
            </div>
            <div data-spot="pos.pay.rows">
              {payRows.map((r, i) => (
                <div key={i} className="s-row" style={{ marginBottom: 6 }}>
                  <select value={r.method} onChange={(e) => setPayRows((p) => p.map((x, j) => (j === i ? { ...x, method: e.target.value as PayRow['method'] } : x)))} style={{ width: 160 }}>
                    {(Object.keys(METHOD_LABEL) as PayRow['method'][]).map((m) => <option key={m} value={m}>{t(METHOD_LABEL[m])}</option>)}
                  </select>
                  <input type="number" value={r.amount} className="num" onChange={(e) => setPayRows((p) => p.map((x, j) => (j === i ? { ...x, amount: Number(e.target.value) } : x)))} onKeyDown={(e) => { if (e.key === 'Enter') complete(); }} />
                  {payRows.length > 1 && <button className="s-x" onClick={() => setPayRows((p) => p.filter((_, j) => j !== i))}>✕</button>}
                </div>
              ))}
              <button className="s-btn sm" data-spot="pos.pay.add-method" onClick={() => setPayRows((p) => [...p, { method: p.some((x) => x.method === 'card') ? 'cash' : 'card', amount: Math.max(0, balance) }])}>+ {lang === 'ur' ? 'ادائیگی کا طریقہ شامل کریں' : 'Add payment method'}</button>
            </div>
            <div data-spot="pos.pay.balance" style={{ marginTop: 12 }}>
              {balance <= 0 && <div className="s-alert success">{lang === 'ur' ? 'واپس کرنے کے لیے بقایا' : 'Change to return'}: <b className="num">{money(-balance)}</b></div>}
              {balance > 0 && customer !== 0 && can('credit_sales') && (
                <div className={`s-alert ${cust.owes + balance > cust.creditLimit ? 'danger' : 'warn'}`}>
                  <b className="num">{money(balance)}</b> {lang === 'ur' ? `${cust.name} کے کھاتے میں ادھار لکھا جائے گا۔` : `will be added to ${cust.name}'s account.`}<br />
                  <small>{lang === 'ur' ? `فی الحال ${money(cust.owes)} واجب ہے، حد ${money(cust.creditLimit)}` : `Currently owes ${money(cust.owes)} of ${money(cust.creditLimit)} limit`}{cust.owes + balance > cust.creditLimit && (lang === 'ur' ? ' — حد سے تجاوز!' : ' — over limit!')}</small>
                </div>)}
              {balance > 0 && customer === 0 && <div className="s-alert warn">{lang === 'ur' ? 'باقی رقم ادھار کرنے کے لیے واک اِن کے بجائے اصل گاہک منتخب کریں۔' : 'Select a real customer (not Walk-in) to sell the remainder on credit.'}</div>}
              {balance > 0 && customer !== 0 && !can('credit_sales') && <div className="s-alert danger">{lang === 'ur' ? 'آپ کو ادھار بیچنے کی اجازت نہیں۔' : "You don't have permission to sell on credit."}</div>}
            </div>
          </div>
          <div className="s-modal-f"><button className="s-btn" onClick={() => setModal(null)}>{lang === 'ur' ? 'واپس' : 'Back'}</button><button className="s-btn success lg" data-spot="pos.pay.complete" onClick={complete} disabled={balance > 0 && (customer === 0 || !can('credit_sales'))}>{lang === 'ur' ? 'فروخت مکمل کریں' : 'Complete sale'} <span className="s-kbd">Enter</span></button></div>
        </div></div>
      )}
      {modal?.kind === 'done' && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="pos.done" style={{ maxWidth: showReceipt ? 720 : 440 }}>
          <div className="s-modal-b" style={{ display: 'grid', gridTemplateColumns: showReceipt ? '1fr 260px' : '1fr', gap: 18 }}>
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'var(--s-success-soft)', color: 'var(--s-success)', display: 'grid', placeItems: 'center', margin: '0 auto 10px' }}><Ic.check width={28} height={28} /></div>
              <h2 style={{ fontSize: 18 }}>{lang === 'ur' ? 'فروخت مکمل' : 'Sale complete'}</h2>
              <div className="s-muted latin" style={{ margin: '4px 0 10px' }}>{lang === 'ur' ? 'انوائس' : 'Invoice'} {modal.invoice}</div>
              {modal.change > 0 && <div style={{ fontSize: 22, fontWeight: 800 }} className="num">{lang === 'ur' ? 'بقایا واپس کریں' : 'Change due'}: {money(modal.change)}</div>}
              {modal.credit > 0 && <div className="s-alert warn num" style={{ display: 'inline-block' }}>{lang === 'ur' ? 'کھاتے میں لکھا گیا' : "Added to customer's account"}: {money(modal.credit)}</div>}
              {modal.change === 0 && modal.credit === 0 && <div className="s-muted">{lang === 'ur' ? 'پوری رقم وصول ہو گئی' : 'Paid in full'}</div>}
              <div className="s-row" style={{ justifyContent: 'center', marginTop: 16 }}>
                <button className="s-btn primary" data-spot="pos.done.print" onClick={() => { setShowReceipt(true); onEvent?.('pos.print'); }}><Ic.print /> {lang === 'ur' ? 'پرنٹ' : 'Print'} <span className="s-kbd">Enter</span></button>
                <button className="s-btn" onClick={newSale}>{lang === 'ur' ? 'نئی فروخت' : 'New sale'}</button>
              </div>
            </div>
            {showReceipt && (
              <div className="s-receipt latin" data-spot="pos.receipt" dir="ltr">
                <div className="c"><b>{BUSINESS.name}</b><br />{BUSINESS.tagline.en}<br />Tel {BUSINESS.phone} · NTN {BUSINESS.ntn}</div>
                <hr /><div className="c"><b>SALE RECEIPT</b></div>
                <div>Invoice: {modal.invoice}<br />Date: 16/08/2026 2:41 PM<br />Client: {cust.name}<br />Cashier: {user.name}</div><hr />
                <table><tbody>{modal.lines.map((l) => <tr key={l.key}><td>{(l.itemId ? ITEMS.find((i) => i.id === l.itemId)!.name.en : l.name).slice(0, 16)}</td><td>{l.qty}×{l.price.toLocaleString()}</td><td style={{ textAlign: 'right' }}>{(l.qty * l.price - l.discount).toLocaleString()}</td></tr>)}</tbody></table>
                <hr /><table><tbody><tr><td>Subtotal</td><td style={{ textAlign: 'right' }}>{subtotal.toLocaleString()}</td></tr><tr><td>Discount</td><td style={{ textAlign: 'right' }}>-{discount.toLocaleString()}</td></tr><tr><td>Tax</td><td style={{ textAlign: 'right' }}>{tax.toLocaleString()}</td></tr><tr><td><b>NET AMOUNT</b></td><td style={{ textAlign: 'right' }}><b>{modal.total.toLocaleString()}</b></td></tr><tr><td>Cash Paid</td><td style={{ textAlign: 'right' }}>{modal.paid.toLocaleString()}</td></tr>{modal.change > 0 && <tr><td>Cash Back</td><td style={{ textAlign: 'right' }}>{modal.change.toLocaleString()}</td></tr>}{modal.credit > 0 && <tr><td>Added to account</td><td style={{ textAlign: 'right' }}>{modal.credit.toLocaleString()}</td></tr>}</tbody></table>
                <hr /><div style={{ fontSize: 9.5 }}>1. Exchange within 7 days with receipt.<br />2. No refund on mobiles once IMEI is registered.</div>
                <hr /><div className="c">Thank you for shopping with us!<br /><span style={{ fontSize: 9 }}>Powered by Yarstack Ledger</span></div>
              </div>)}
          </div>
        </div></div>
      )}
    </SimShell>
  );
}
