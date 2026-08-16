'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSim } from '../SimContext';
import { SimShell } from '../SimShell';
import { Ic } from '../icons';
import { ITEMS, CATEGORIES, BUSINESS, type Item, type Category } from '@/lib/demoData';
import { UNITS } from './SetupScreen';

type Modal = null | { kind: 'add' } | { kind: 'edit'; id: number } | { kind: 'categories' };
type Form = { name: string; sku: string; barcode: string; category: number; cost: string; price: string; tax: string; unit: string; stock: string; reorder: string; hasVariants: boolean; trackSerials: boolean };

// The units this shop's business type offers (real app: config.units,
// served from the backend's NICHE_UNITS). First one is the default a new
// item gets -- not a hardcoded 'pcs'.
const SHOP_UNITS = UNITS[BUSINESS.type];
const blank: Form = { name: '', sku: '', barcode: '', category: 1, cost: '', price: '', tax: '', unit: SHOP_UNITS[0], stock: '', reorder: '', hasVariants: false, trackSerials: false };
function fromItem(it: Item, lang: 'en' | 'ur'): Form {
  return { name: it.name[lang], sku: it.sku, barcode: it.barcode, category: it.category, cost: String(it.cost), price: String(it.price), tax: '', unit: it.unit ?? SHOP_UNITS[0], stock: String(it.stock), reorder: String(it.reorder), hasVariants: !!it.hasVariants, trackSerials: !!it.trackSerials };
}

export function InventoryScreen() {
  const { lang, t, money, scene, sceneKey, modules, isAdmin, onEvent } = useSim();
  const ur = lang === 'ur';
  const [items, setItems] = useState<Item[]>(ITEMS);
  const [cats, setCats] = useState<Category[]>(CATEGORIES);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(0);
  const [modal, setModal] = useState<Modal>(null);
  const [form, setForm] = useState<Form>(blank);
  const [variants, setVariants] = useState<Item['variants']>([]);
  const [newVar, setNewVar] = useState({ name: '', price: '', stock: '' });
  const [serials, setSerials] = useState<NonNullable<Item['serials']>>([]);
  const [paste, setPaste] = useState('');
  const [newCat, setNewCat] = useState({ name: '', tax: '' });
  const [flash, setFlash] = useState<string | null>(null);
  const [showBarcode, setShowBarcode] = useState(false);

  function openEdit(id: number, list = items) {
    const it = list.find((i) => i.id === id); if (!it) return;
    setForm(fromItem(it, lang)); setVariants(it.variants ?? []); setSerials(it.serials ?? []); setPaste(''); setShowBarcode(false);
    setModal({ kind: 'edit', id });
  }
  function openAdd() { setForm(blank); setVariants([]); setSerials([]); setPaste(''); setShowBarcode(false); setModal({ kind: 'add' }); }

  useEffect(() => {
    const s = scene as { modal?: 'add' | 'edit' | 'categories'; editId?: number; category?: number };
    setItems(ITEMS); setCats(CATEGORIES); setSearch(''); setCategory(s.category ?? 0); setFlash(null); setNewCat({ name: '', tax: '' }); setNewVar({ name: '', price: '', stock: '' });
    if (s.modal === 'add') openAdd();
    else if (s.modal === 'edit') openEdit(s.editId ?? 7, ITEMS);
    else if (s.modal === 'categories') setModal({ kind: 'categories' });
    else setModal(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneKey]);

  const visible = useMemo(() => items.filter((i) => (!category || i.category === category) && (!search || t(i.name).toLowerCase().includes(search.toLowerCase()) || i.barcode.includes(search) || i.sku.toLowerCase().includes(search.toLowerCase()))), [items, category, search, t]);
  const firstLowId = visible.find((i) => i.stock <= i.reorder)?.id;
  const say = (m: string) => { setFlash(m); window.setTimeout(() => setFlash(null), 2500); };
  const f = (patch: Partial<Form>) => setForm((x) => ({ ...x, ...patch }));

  function save() {
    if (!form.name.trim() || !form.price) return;
    if (modal?.kind === 'edit') {
      setItems((all) => all.map((i) => (i.id === modal.id ? { ...i, name: { ...i.name, [lang]: form.name }, sku: form.sku, barcode: form.barcode || i.barcode, category: form.category, cost: Number(form.cost) || 0, price: Number(form.price) || 0, unit: form.unit === SHOP_UNITS[0] ? undefined : form.unit, stock: form.trackSerials ? serials.filter((s) => s.status === 'in_stock').length : Number(form.stock) || 0, reorder: Number(form.reorder) || 0, hasVariants: form.hasVariants, trackSerials: form.trackSerials, variants, serials } : i)));
      say(ur ? 'آئٹم محفوظ ہو گیا۔' : 'Item saved.');
    } else {
      const id = Math.max(...items.map((i) => i.id)) + 1;
      setItems((all) => [{ id, name: { en: form.name, ur: form.name }, sku: form.sku || `ITM-${id}`, barcode: form.barcode || `88060920${String(id).padStart(4, '0')}`, category: form.category, cost: Number(form.cost) || 0, price: Number(form.price) || 0, stock: Number(form.stock) || 0, reorder: Number(form.reorder) || 0, unit: form.unit === SHOP_UNITS[0] ? undefined : form.unit, hasVariants: form.hasVariants, trackSerials: form.trackSerials, color: '#7a6852', variants, serials }, ...all]);
      say(ur ? 'آئٹم شامل ہو گیا — بارکوڈ خود بن گیا۔' : 'Item added — barcode created automatically.');
    }
    setModal(null); onEvent?.('inv.save');
  }
  function addVariant() { if (!newVar.name) return; setVariants((v) => [...(v ?? []), { id: Date.now(), name: newVar.name, price: Number(newVar.price) || Number(form.price) || 0, stock: Number(newVar.stock) || 0 }]); setNewVar({ name: '', price: '', stock: '' }); }
  function addSerials() { const list = paste.split(/\r?\n/).map((s) => s.trim()).filter(Boolean); if (!list.length) return; setSerials((s) => [...s, ...list.filter((x) => !s.some((e) => e.serial === x)).map((serial) => ({ serial, status: 'in_stock' as const }))]); setPaste(''); }
  function addCat() { if (!newCat.name.trim()) return; setCats((c) => [...c, { id: Date.now(), name: { en: newCat.name, ur: newCat.name }, tax: newCat.tax === '' ? undefined : Number(newCat.tax) }]); setNewCat({ name: '', tax: '' }); }

  const editItem = modal?.kind === 'edit' ? items.find((i) => i.id === modal.id) : undefined;
  const inStock = serials.filter((s) => s.status === 'in_stock').length, soldN = serials.length - inStock;

  return (
    <SimShell>
      <div className="s-content">
        <div className="s-toolbar">
          <div style={{ position: 'relative', flex: 1 }} data-spot="inv.search">
            <span style={{ position: 'absolute', insetInlineStart: 10, top: 9, color: 'var(--s-muted)' }}><Ic.search /></span>
            <input type="text" className="latin" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={ur ? 'نام یا بارکوڈ سے تلاش کریں...' : 'Search by name or barcode...'} style={{ width: '100%', paddingInlineStart: 32 }} />
          </div>
          <button className="s-btn" data-spot="inv.categories-btn" onClick={() => setModal({ kind: 'categories' })}>{ur ? 'کیٹیگریز' : 'Categories'}</button>
          <button className="s-btn primary" data-spot="inv.add" onClick={openAdd}>+ {ur ? 'آئٹم شامل کریں' : 'Add item'}</button>
        </div>
        <div className="s-pills" data-spot="inv.pills" style={{ marginBottom: 12 }}>
          <button className={`s-pill ${!category ? 'active' : ''}`} onClick={() => setCategory(0)}>{ur ? 'تمام' : 'All'} <span className="num">({items.length})</span></button>
          {cats.map((c) => <button key={c.id} className={`s-pill ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>{t(c.name)} <span className="num">({items.filter((i) => i.category === c.id).length})</span></button>)}
        </div>
        {flash && <div className="s-alert success" style={{ marginBottom: 10 }} role="status"><Ic.check /> {flash}</div>}

        <div className="s-tiles" data-spot="inv.grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
          {visible.map((it) => { const low = it.stock <= it.reorder; return (
            <div key={it.id} className="s-tile" data-spot={it.id === firstLowId ? 'inv.card.low' : undefined} style={{ padding: 10, gap: 6 }}>
              <div className="ph" style={{ background: it.color, height: 62 }}>{t(it.name)[0]}</div>
              <div className="nm" style={{ fontSize: 12.5 }}>{t(it.name)}
                {it.hasVariants && <span className="tag">{ur ? 'ورائٹی' : 'variants'}</span>}
                {it.trackSerials && <span className="tag">{ur ? 'سیریل' : 'serials'}</span>}
              </div>
              <div className="st">{t(cats.find((c) => c.id === it.category)?.name ?? { en: '—', ur: '—' })}</div>
              <div className="pr num" style={{ fontSize: 13 }}>{money(it.price)}</div>
              <div className={`st num ${low ? 'low' : ''}`}>{ur ? 'اسٹاک' : 'Stock'}: {it.stock}{it.unit ? ` ${it.unit}` : ''}{low && (ur ? ' -- دوبارہ منگوائیں' : ' -- reorder')}</div>
              <button className="s-btn sm" style={{ marginTop: 2 }} onClick={() => openEdit(it.id)}>{ur ? 'ترمیم' : 'Edit'}</button>
            </div>); })}
          {!visible.length && <div className="s-empty" style={{ gridColumn: '1 / -1' }}>{ur ? 'کوئی آئٹم نہیں ملا۔' : 'No items found.'}</div>}
        </div>
      </div>

      {/* Add / Edit modal */}
      {(modal?.kind === 'add' || modal?.kind === 'edit') && (
        <div className="s-modal-bg"><div className="s-modal wide" data-spot="inv.modal">
          <div className="s-modal-h"><h2>{modal.kind === 'add' ? (ur ? 'نیا آئٹم' : 'Add item') : (ur ? 'آئٹم میں ترمیم' : 'Edit item')}</h2><button className="s-x" onClick={() => setModal(null)} aria-label="Close">✕</button></div>
          <div className="s-modal-b">
            <div className="s-form-2">
              <div><label>{ur ? 'نام' : 'Name'}</label><input type="text" value={form.name} onChange={(e) => f({ name: e.target.value })} placeholder={ur ? 'مثلاً: فاسٹ چارجر' : 'e.g. Fast Charger'} autoFocus={modal.kind === 'add'} /></div>
              <div><label>{ur ? 'تصویر (اختیاری)' : 'Photo (optional)'}</label><input type="file" accept="image/*" style={{ fontSize: 12 }} /></div>
              <div><label>{ur ? 'آپ کا اپنا کوڈ (اختیاری)' : 'Your own code (optional)'}</label><input type="text" className="latin" value={form.sku} onChange={(e) => f({ sku: e.target.value })} placeholder="SKU" /></div>
              <div data-spot="inv.modal.barcode"><label>{ur ? 'بارکوڈ' : 'Barcode'}</label><input type="text" className="latin num" value={form.barcode} onChange={(e) => f({ barcode: e.target.value })} placeholder={ur ? 'اسکین کریں یا خالی چھوڑیں' : 'scan or leave blank'} />
                <div className="s-help">{ur ? 'خالی چھوڑیں -- ہم خود بنا دیں گے' : "leave blank -- we'll create one"}</div>
                {modal.kind === 'edit' && <a href="#" data-spot="inv.barcode-link" style={{ fontSize: 11.5, color: 'var(--s-primary)', fontWeight: 600, textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); setShowBarcode((v) => !v); }}>{ur ? 'بارکوڈ دیکھیں / پرنٹ کریں' : 'View / print barcode'}</a>}
                {showBarcode && <div className="latin" style={{ marginTop: 6, padding: 8, border: '1px dashed var(--s-border)', borderRadius: 6, textAlign: 'center', width: 170 }}>
                  <svg width="150" height="38" aria-hidden>{form.barcode.split('').map((ch, i) => <rect key={i} x={i * 12} y={0} width={(Number(ch) % 3) + 1} height={30} fill="#222" />)}</svg>
                  <div className="num" style={{ fontSize: 10.5 }}>{form.barcode}</div><div style={{ fontSize: 10 }}>{form.name}</div>
                </div>}
              </div>
              <div><label>{ur ? 'کیٹیگری' : 'Category'}</label><select value={form.category} onChange={(e) => f({ category: Number(e.target.value) })}>{cats.map((c) => <option key={c.id} value={c.id}>{t(c.name)}</option>)}</select></div>
              {/* Same control as the real item form: the business type's units in a
                  dropdown (default = first), plus "Other..." for free text -- how a
                  mobile shop still adds fabric by the meter. */}
              <div data-spot="inv.unit">
                <label>{ur ? 'کس یونٹ سے بکتا ہے' : 'Sold by (unit)'}</label>
                {(() => {
                  const isOther = !SHOP_UNITS.includes(form.unit);
                  return (
                    <>
                      <select className="latin" value={isOther ? '__other' : form.unit} onChange={(e) => f({ unit: e.target.value === '__other' ? '' : e.target.value })}>
                        {SHOP_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                        <option value="__other">{ur ? 'دیگر...' : 'Other...'}</option>
                      </select>
                      {isOther && <input type="text" className="latin" placeholder={ur ? 'مثلاً meter, kg' : 'e.g. meter, kg'} value={form.unit} onChange={(e) => f({ unit: e.target.value })} style={{ marginTop: 6 }} />}
                    </>
                  );
                })()}
              </div>
              <div data-spot="inv.modal.cost"><label>{ur ? 'آپ نے کتنے میں خریدا' : 'What you paid for it'}</label><input type="number" className="num" value={form.cost} onChange={(e) => f({ cost: e.target.value })} placeholder="0" /></div>
              <div data-spot="inv.modal.price"><label>{ur ? 'آپ کتنے میں بیچتے ہیں' : 'What you sell it for'}</label><input type="number" className="num" value={form.price} onChange={(e) => f({ price: e.target.value })} placeholder="0" />
                {Number(form.cost) > 0 && Number(form.price) > 0 && <div className="s-help num">{ur ? 'منافع' : 'Margin'}: {money(Number(form.price) - Number(form.cost))} ({Math.round(((Number(form.price) - Number(form.cost)) / Number(form.price)) * 100)}%)</div>}</div>
              <div><label>{ur ? 'ٹیکس (%)' : 'Tax (%)'}</label><input type="number" className="num" value={form.tax} onChange={(e) => f({ tax: e.target.value })} placeholder={ur ? 'خالی = دکان کی شرح' : 'blank = shop rate'} /><div className="s-help">{ur ? 'خالی = دکان کی شرح' : 'blank = shop rate'}</div></div>
              <div data-spot="inv.modal.reorder"><label>{ur ? 'ری آرڈر لیول' : 'Reorder level'}</label><input type="number" className="num" value={form.reorder} onChange={(e) => f({ reorder: e.target.value })} placeholder="0" /><div className="s-help">{ur ? 'اسٹاک اس سے کم ہو تو ڈیش بورڈ پر الرٹ' : 'Dashboard warns you when stock drops to this'}</div></div>
              <div><label>{ur ? 'اسٹاک کی مقدار' : 'Stock quantity'}</label><input type="number" className="num" value={form.trackSerials ? String(inStock) : form.stock} disabled={form.trackSerials} onChange={(e) => f({ stock: e.target.value })} placeholder="0" style={form.trackSerials ? { background: '#faf6f0' } : undefined} />
                {form.trackSerials && <div className="s-help">{ur ? 'سیریل ٹریکنگ آن ہے — اسٹاک سیریل نمبروں سے گنا جاتا ہے' : 'Serial tracking is on — stock is counted from the serial numbers below'}</div>}</div>
              <div style={{ alignSelf: 'end', paddingBottom: 4 }}>
                {modules.item_variants && <label className="s-check" data-spot="inv.modal.variants-toggle"><input type="checkbox" checked={form.hasVariants} onChange={(e) => f({ hasVariants: e.target.checked })} /><span>{ur ? 'ورائٹی ہیں (سائز/رنگ)' : 'Has variants (size/color)'}</span></label>}
                {modules.serial_tracking && <label className="s-check" data-spot="inv.modal.serials-toggle"><input type="checkbox" checked={form.trackSerials} onChange={(e) => f({ trackSerials: e.target.checked })} /><span>{ur ? 'سیریل/IMEI نمبر ٹریک کریں' : 'Track serial/IMEI numbers'}</span></label>}
              </div>
            </div>

            {form.hasVariants && modules.item_variants && (
              <div className="s-card" data-spot="inv.variants" style={{ marginTop: 14, boxShadow: 'none' }}>
                <div className="s-card-h"><h3>{ur ? 'ورائٹیز' : 'Variants'}</h3><span className="s-help num" style={{ margin: 0 }}>{variants?.length ?? 0}</span></div>
                <table>
                  <thead><tr><th>{ur ? 'ورائٹی' : 'Variant'}</th><th>{ur ? 'بارکوڈ' : 'Barcode'}</th><th>{ur ? 'قیمت' : 'Price'}</th><th>{ur ? 'اسٹاک' : 'Stock'}</th><th /></tr></thead>
                  <tbody>
                    {(variants ?? []).map((v) => <tr key={v.id}><td style={{ fontWeight: 600 }}>{v.name}</td><td className="latin num s-muted">{form.barcode || '8806092'}-{String(v.id).slice(-2)}</td><td className="num">{money(v.price)}</td><td className="num">{v.stock}</td><td style={{ textAlign: 'end' }}><button className="s-x" onClick={() => setVariants((vs) => (vs ?? []).filter((x) => x.id !== v.id))} aria-label="Remove">✕</button></td></tr>)}
                    {!variants?.length && <tr><td colSpan={5} className="s-empty">{ur ? 'ابھی کوئی ورائٹی نہیں۔' : 'No variants yet.'}</td></tr>}
                    <tr><td><input type="text" value={newVar.name} onChange={(e) => setNewVar({ ...newVar, name: e.target.value })} placeholder={ur ? 'مثلاً: نیلا / M' : 'e.g. Blue / M'} style={{ padding: '5px 8px' }} /></td><td className="s-muted" style={{ fontSize: 11 }}>{ur ? 'خودکار' : 'auto'}</td><td><input type="number" className="num" value={newVar.price} onChange={(e) => setNewVar({ ...newVar, price: e.target.value })} placeholder={form.price || '0'} style={{ padding: '5px 8px', width: 90 }} /></td><td><input type="number" className="num" value={newVar.stock} onChange={(e) => setNewVar({ ...newVar, stock: e.target.value })} placeholder="0" style={{ padding: '5px 8px', width: 70 }} /></td><td style={{ textAlign: 'end' }}><button className="s-btn sm" onClick={addVariant}>+ {ur ? 'شامل' : 'Add'}</button></td></tr>
                  </tbody>
                </table>
              </div>
            )}

            {form.trackSerials && modules.serial_tracking && (
              <div className="s-card" data-spot="inv.serials" style={{ marginTop: 14, boxShadow: 'none' }}>
                <div className="s-card-h"><h3>{ur ? `سیریل / IMEI نمبر (${inStock} اسٹاک میں، ${soldN} فروخت)` : `Serial / IMEI numbers (${inStock} in stock, ${soldN} sold)`}</h3></div>
                <div style={{ padding: '10px 14px' }}>
                  {serials.length ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>{serials.map((s) => <span key={s.serial} className="latin num" style={{ border: '1px solid var(--s-border)', borderRadius: 6, padding: '3px 8px', fontSize: 11.5, display: 'inline-flex', gap: 6, alignItems: 'center' }}>{s.serial} <span className={`s-badge ${s.status === 'in_stock' ? 'success' : ''}`}>{s.status === 'in_stock' ? (ur ? 'اسٹاک میں' : 'in stock') : (ur ? 'فروخت' : 'sold')}</span></span>)}</div>
                    : <div className="s-help" style={{ marginBottom: 8 }}>{ur ? 'ابھی کوئی سیریل نہیں۔' : 'No serials added yet.'}</div>}
                  <label>{ur ? 'ہر لائن پر ایک سیریل/IMEI لکھیں یا پیسٹ کریں — اسٹاک بڑھ جائے گا' : 'Paste one serial/IMEI per line to add stock'}</label>
                  <textarea className="latin" rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'356789012345674\n356789012345675'} />
                  <div className="s-row" style={{ marginTop: 6, justifyContent: 'space-between' }}><span className="s-help num" style={{ margin: 0 }}>{paste.split(/\r?\n/).filter((x) => x.trim()).length} {ur ? 'نئے' : 'to add'}</span><button className="s-btn sm" onClick={addSerials}>{ur ? 'سیریل شامل کریں' : 'Add serials'}</button></div>
                </div>
              </div>
            )}
          </div>
          <div className="s-modal-f" style={{ justifyContent: 'space-between' }}>
            <div>{editItem && isAdmin && <button className="s-btn danger" onClick={() => { setItems((all) => all.filter((i) => i.id !== editItem.id)); setModal(null); say(ur ? 'آئٹم حذف ہو گیا۔' : 'Item deleted.'); }}>{ur ? 'حذف' : 'Delete'}</button>}</div>
            <div className="s-row" style={{ gap: 8 }}><button className="s-btn" onClick={() => setModal(null)}>{ur ? 'منسوخ' : 'Cancel'}</button><button className="s-btn primary" onClick={save} disabled={!form.name.trim() || !form.price}>{ur ? 'محفوظ کریں' : 'Save'}</button></div>
          </div>
        </div></div>
      )}

      {/* Categories modal */}
      {modal?.kind === 'categories' && (
        <div className="s-modal-bg"><div className="s-modal" data-spot="inv.categories-modal">
          <div className="s-modal-h"><h2>{ur ? 'کیٹیگریز' : 'Categories'}</h2><button className="s-x" onClick={() => setModal(null)} aria-label="Close">✕</button></div>
          <div className="s-modal-b">
            <table>
              <thead><tr><th>{ur ? 'نام' : 'Name'}</th><th>{ur ? 'ٹیکس' : 'Tax'}</th><th>{ur ? 'آئٹمز' : 'Items'}</th>{isAdmin && <th />}</tr></thead>
              <tbody>
                {cats.map((c) => <tr key={c.id}><td style={{ fontWeight: 600 }}>{t(c.name)}</td><td className="num">{c.tax == null ? <span className="s-muted">{ur ? 'دکان کی شرح' : 'shop default'}</span> : `${c.tax}%`}</td><td className="num s-muted">{items.filter((i) => i.category === c.id).length}</td>{isAdmin && <td style={{ textAlign: 'end' }}><button className="s-btn sm danger" onClick={() => setCats((cs) => cs.filter((x) => x.id !== c.id))} disabled={items.some((i) => i.category === c.id)} title={items.some((i) => i.category === c.id) ? (ur ? 'پہلے آئٹم دوسری کیٹیگری میں منتقل کریں' : 'Move its items first') : undefined}>{ur ? 'حذف' : 'Delete'}</button></td>}</tr>)}
                {!cats.length && <tr><td colSpan={4} className="s-empty">{ur ? 'ابھی کوئی کیٹیگری نہیں۔' : 'No categories yet.'}</td></tr>}
                <tr><td><input type="text" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} placeholder={ur ? 'کیٹیگری کا نام' : 'Category name'} style={{ padding: '5px 8px' }} onKeyDown={(e) => { if (e.key === 'Enter') addCat(); }} /></td><td><input type="number" className="num" value={newCat.tax} onChange={(e) => setNewCat({ ...newCat, tax: e.target.value })} placeholder={ur ? 'ٹیکس % (خالی = دکان کی شرح)' : 'Tax % (blank = shop default)'} style={{ padding: '5px 8px', width: 170 }} /></td><td colSpan={isAdmin ? 2 : 1} style={{ textAlign: 'end' }}><button className="s-btn sm primary" onClick={addCat} disabled={!newCat.name.trim()}>+ {ur ? 'شامل' : 'Add'}</button></td></tr>
              </tbody>
            </table>
            <div className="s-help" style={{ marginTop: 8 }}>{ur ? 'کیٹیگری کا ٹیکس اس کے سب آئٹمز پر لگتا ہے، جب تک آئٹم پر الگ ٹیکس نہ رکھا ہو۔' : "A category's tax applies to all its items unless the item sets its own."}</div>
          </div>
          <div className="s-modal-f"><button className="s-btn primary" onClick={() => setModal(null)}>{ur ? 'ہو گیا' : 'Done'}</button></div>
        </div></div>
      )}
    </SimShell>
  );
}
