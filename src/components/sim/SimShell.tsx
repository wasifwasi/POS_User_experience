'use client';
import { useState, type ReactNode } from 'react';
import { useSim, L2 } from './SimContext';
import { Ic } from './icons';
import { BUSINESS } from '@/lib/demoData';
import type { SimScreen, PermKey } from '@/lib/types';

type NavItem = { key: SimScreen; label: { en: string; ur: string }; icon: keyof typeof Ic; adminOnly?: boolean; perm?: PermKey; module?: 'quotations' };
export const NAV: NavItem[] = [
  { key: 'dashboard', label: L2('Dashboard', 'ڈیش بورڈ'), icon: 'dashboard' },
  { key: 'pos', label: L2('Sales Register', 'سیلز رجسٹر'), icon: 'pos', perm: 'sales' },
  { key: 'sales-history', label: L2('Sales History', 'فروخت کی تاریخ'), icon: 'transactions', perm: 'sales' },
  { key: 'inventory', label: L2('Inventory', 'انوینٹری'), icon: 'inventory', perm: 'inventory' },
  { key: 'quotations', label: L2('Quotations', 'کوٹیشنز'), icon: 'quote', perm: 'quotations', module: 'quotations' },
  { key: 'customers', label: L2('Customers', 'گاہک'), icon: 'customers', perm: 'customers' },
  { key: 'suppliers', label: L2('Suppliers', 'سپلائرز'), icon: 'suppliers', perm: 'customers' },
  { key: 'expenses', label: L2('Expenses', 'اخراجات'), icon: 'expenses', perm: 'expenses' },
  { key: 'cashup', label: L2('Cash Count', 'کیش گنتی'), icon: 'cashup', perm: 'cashup' },
  { key: 'reports', label: L2('Reports', 'رپورٹس'), icon: 'reports', perm: 'reports' },
  { key: 'staff', label: L2('Staff', 'عملہ'), icon: 'staff', adminOnly: true },
  { key: 'activity-log', label: L2('Activity Log', 'سرگرمی لاگ'), icon: 'activityLog', adminOnly: true },
  { key: 'settings', label: L2('Settings', 'ترتیبات'), icon: 'settings', adminOnly: true },
];

const TITLES: Record<string, { en: string; ur: string }> = Object.fromEntries(NAV.map((n) => [n.key, n.label]));
const SUBS: Partial<Record<SimScreen, { en: string; ur: string }>> = {
  dashboard: L2("Today at a glance", 'آج کا خلاصہ'),
  pos: L2('Scan, tap, charge — that\'s a sale', 'اسکین، ٹیپ، چارج — فروخت مکمل'),
  'sales-history': L2('Every invoice, returns and voids', 'ہر انوائس، واپسی اور منسوخی'),
  inventory: L2('Items, stock, barcodes, variants', 'آئٹمز، اسٹاک، بارکوڈ، ورائٹی'),
  quotations: L2('Quotes that turn into sales', 'کوٹیشن جو فروخت بن جائیں'),
  customers: L2('Contacts and udhaar (credit) accounts', 'رابطے اور ادھار کھاتے'),
  suppliers: L2('Who you buy from', 'آپ کس سے مال لیتے ہیں'),
  expenses: L2('Money going out', 'خرچ ہونے والی رقم'),
  cashup: L2('Close the drawer at day end', 'دن کے آخر میں دراز بند کریں'),
  reports: L2('Sales, profit and margins', 'فروخت، منافع اور مارجن'),
  staff: L2('Accounts and permissions', 'اکاؤنٹس اور اجازتیں'),
  'activity-log': L2('Who did what, when', 'کس نے کیا کیا، کب'),
  settings: L2('Store, receipts, backups, updates', 'دکان، رسیدیں، بیک اپ، اپڈیٹس'),
};

/**
 * Subscription countdown banner -- mirrors the real app's #subscription-banner
 * (frontend/public/js/views/shell.js) exactly: amber "warning" in the last 7
 * days before expiry, red "grace" for the 7 days after it. Selling keeps
 * working under both; only "grace" pauses management actions. Driven by the
 * step's scene so any screen can show it, because the real one sits above
 * every page. Never a modal: the shop must keep working under it.
 */
function SubscriptionBanner({ phase, days }: { phase: 'warning' | 'grace'; days: number }) {
  const { lang } = useSim();
  const ur = lang === 'ur';
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const text = phase === 'grace'
    ? (ur ? `سبسکرپشن ختم ہو گئی۔ ${days} دن کی مہلت باقی ہے -- فروخت جاری ہے، کچھ انتظامی آپشنز تجدید تک روک دیے گئے ہیں۔`
          : `Subscription expired. ${days} day(s) of grace left -- sales still work, some management options are paused until you renew.`)
    : (ur ? `آپ کی سبسکرپشن ${days} دن میں ختم ہو رہی ہے۔ حدود سے بچنے کے لیے ابھی تجدید کریں۔`
          : `Your subscription ends in ${days} day(s). Renew now to avoid limits.`);
  return (
    <>
      <div className={`s-sub-banner ${phase}`} data-spot="shell.sub-banner" role="status">
        <span>{text}</span>
        <button className="s-btn sm" data-spot="shell.sub-renew" onClick={() => { setOpen(true); setDone(false); }}>{ur ? 'تجدید کریں' : 'Renew'}</button>
      </div>
      {open && (
        <div className="s-modal-bg" onClick={() => setOpen(false)}>
          <div className="s-modal narrow" data-spot="shell.sub-dialog" role="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="s-modal-h"><h2>{ur ? 'اپنی سبسکرپشن کی تجدید کریں' : 'Renew your subscription'}</h2><button className="s-x" onClick={() => setOpen(false)}>✕</button></div>
            <div className="s-modal-b">
              <p className="s-muted" style={{ marginTop: 0, fontSize: 12.5 }}>{ur ? 'موصول ہونے والی نئی ایکٹیویشن کی درج کریں (1 ماہ، 6 ماہ یا سالانہ)۔ آپ کی دکان میں کوئی رکاوٹ نہیں آئے گی۔' : 'Paste the new activation key you received (1-month, 6-month or yearly). Your shop is not interrupted.'}</p>
              <label>{ur ? 'ایکٹیویشن کی' : 'Activation key'}</label>
              <input type="text" className="latin" defaultValue="" placeholder="XXXX-XXXX-XXXX-XXXX" style={{ fontFamily: 'ui-monospace, monospace', letterSpacing: '.06em' }} />
              {done && <div className="s-alert success" style={{ marginTop: 10 }}>{ur ? 'تجدید ہو گئی۔ 16 ستمبر 2026 تک کارآمد۔' : 'Renewed. Valid until 16 Sep 2026.'}</div>}
              <div className="s-row" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
                <button className="s-btn" onClick={() => setOpen(false)}>{ur ? 'منسوخ' : 'Cancel'}</button>
                <button className="s-btn primary" onClick={() => setDone(true)}>{ur ? 'تجدید کریں' : 'Renew'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SimShell({ children, updateDot, supportDot }: { children: ReactNode; updateDot?: boolean; supportDot?: boolean }) {
  const { lang, t, user, screen, can, isAdmin, modules, navigate, scene } = useSim();
  const visible = NAV.filter((n) => (!n.adminOnly || isAdmin) && (!n.perm || can(n.perm)) && (!n.module || modules[n.module]));
  const initials = user.name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();
  const sub = (scene as { subscription?: { phase: 'warning' | 'grace'; days: number } }).subscription;
  return (
    <>
      <aside className="s-sidebar" data-spot="shell.sidebar" aria-label="Sidebar">
        <div className="s-brand" data-spot="shell.brand">
          <div className="s-brand-mark">{BUSINESS.name[0]}</div>
          <div><b>{BUSINESS.name}</b><small>{t(BUSINESS.tagline)}</small></div>
        </div>
        <nav className="s-nav">
          {visible.map((n) => {
            const I = Ic[n.icon];
            return (
              <a key={n.key} href="#" data-spot={`shell.nav.${n.key}`} className={n.key === screen ? 'active' : ''}
                 onClick={(e) => { e.preventDefault(); navigate?.(n.key); }}>
                <I /><span>{t(n.label)}</span>
                {n.key === 'settings' && updateDot && <span className="dot" data-spot="shell.update-dot" title="Update available" />}
              </a>
            );
          })}
        </nav>
        <div className="s-sidebar-foot">v2.4.1 · {lang === 'ur' ? 'آف لائن محفوظ' : 'Offline-ready'}</div>
      </aside>
      <div className="s-main">
        {sub && <SubscriptionBanner phase={sub.phase} days={sub.days} />}
        <header className="s-topbar">
          <div>
            <h1>{t(TITLES[screen] ?? L2('', ''))}</h1>
            {SUBS[screen] && <div className="sub">{t(SUBS[screen]!)}</div>}
          </div>
          <div className="grow" />
          <div className="s-lang" data-spot="shell.lang" role="group" aria-label="Language">
            <button className={lang === 'en' ? 'active' : ''}>English</button>
            <button className={lang === 'ur' ? 'active' : ''}>اردو</button>
          </div>
          <div className="s-clock num" data-spot="shell.clock">{lang === 'ur' ? '16 اگست 2026' : 'Sat 16 Aug 2026'}<br />2:41 PM</div>
          <div className="s-user" data-spot="shell.user">
            <div className="s-avatar">{initials}</div>
            <div><b>{user.name}</b><small>{isAdmin ? (lang === 'ur' ? 'بزنس ایڈمن' : 'Business Admin') : (lang === 'ur' ? 'عملہ' : 'Staff')}</small></div>
          </div>
          <button className="s-btn sm" data-spot="shell.password">{lang === 'ur' ? 'پاس ورڈ' : 'Password'}</button>
          <button className="s-btn sm" data-spot="shell.logout"><Ic.logout /> {lang === 'ur' ? 'لاگ آؤٹ' : 'Log out'}</button>
        </header>
        {children}
      </div>
      {supportDot && <div className="s-dot-support" data-spot="shell.support-dot" title="Remote support session active" />}
    </>
  );
}
