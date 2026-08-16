'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { Lang } from '@/lib/i18n';
import { pick, other } from '@/lib/i18n';
import type { RoleTour, SimScreen, Step } from '@/lib/types';
import { OWNER_USER, CASHIER_USER } from '@/lib/types';
import { UI, fmt } from '@/lib/ui';
import { ROLE_META } from '@/content/roles';
import { SimContext } from '@/components/sim/SimContext';
import { ScreenRouter } from '@/components/sim/ScreenRouter';
import { TourFrame } from './TourFrame';
import { Ic } from '@/components/sim/icons';

export function TourPlayer({ tour, lang }: { tour: RoleTour; lang: Lang }) {
  const t = useCallback((l: { en: string; ur: string }) => pick(l, lang), [lang]);
  const steps = useMemo(() => tour.chapters.flatMap((c) => c.steps.map((s) => ({ ...s, chapter: c }))), [tour]);
  const total = steps.length;
  const [idx, setIdx] = useState<number>(-1); // -1 intro, total = outro
  const [tried, setTried] = useState<Record<string, boolean>>({});
  const reduce = useReducedMotion();
  const meta = ROLE_META[tour.id];
  const defaultUser = tour.id === 'staff' ? CASHIER_USER : OWNER_USER;
  const router = useRouter();

  // restore from hash
  useEffect(() => {
    const read = () => {
      const m = /#s=(\d+)/.exec(window.location.hash);
      if (m) setIdx(Math.min(total, Math.max(-1, Number(m[1]) - 1)));
      else if (window.location.hash === '#done') setIdx(total);
      else if (!window.location.hash || window.location.hash === '#start') setIdx(-1);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [total]);
  const navigated = useRef(false);
  useEffect(() => {
    if (!navigated.current) return; // only mirror user navigation into the URL
    const h = idx >= 0 && idx < total ? `#s=${idx + 1}` : idx >= total ? '#done' : '#start';
    history.replaceState(null, '', window.location.pathname + h);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [idx, total]);

  const go = useCallback((n: number) => { navigated.current = true; setIdx(Math.min(total, Math.max(-1, n))); }, [total]);
  const next = useCallback(() => go(idx + 1), [go, idx]);
  const prev = useCallback(() => go(idx - 1), [go, idx]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const fwd = lang === 'ur' ? 'ArrowLeft' : 'ArrowRight';
      const bwd = lang === 'ur' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd) next(); else if (e.key === bwd) prev();
      else if (e.key === 'Escape') router.push(`/${lang}`);
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [next, prev, lang, router]);

  const step: (Step & { chapter: RoleTour['chapters'][number] }) | null = idx >= 0 && idx < total ? steps[idx] : null;
  const user = step?.user ?? defaultUser;
  const modules = { quotations: true, item_variants: true, serial_tracking: true, multi_location: tour.id === 'owner' };

  const navigate = (s: SimScreen) => { const i = steps.findIndex((x) => x.screen === s); if (i >= 0) go(i); };
  const onEvent = () => { if (step) setTried((m) => (m[step.id] ? m : { ...m, [step.id]: true })); };

  const progress = idx < 0 ? 0 : Math.round(((Math.min(idx, total)) / total) * 100);

  return (
    <div className="tour">
      <header className="tour-top">
        <Link href={`/${lang}`} className="btn btn-ghost" style={{ minHeight: 36, padding: '.35rem .8rem' }} aria-label={t(UI.exit)}><Ic.x width={16} height={16} /> <span className="hide-sm">{t(UI.exit)}</span></Link>
        <span className="role"><span className="sw" style={{ background: meta.color }} /><span>{t(tour.name)}</span></span>
        <div className="grow" />
        {step && <span className="tour-keys hide-sm">{fmt(t(UI.stepOf), { a: idx + 1, b: total })}</span>}
        <div className="tour-progress" aria-hidden><i style={{ width: `${progress}%` }} /></div>
        <Link href={`/${other(lang)}/tour/${tour.id}${idx >= 0 && idx < total ? `#s=${idx + 1}` : ''}`} className="btn btn-ghost" style={{ minHeight: 36, padding: '.35rem .8rem' }} lang={other(lang)}><span className="hide-sm">{t(UI.switchLang)}</span><span className="show-sm">{lang === 'en' ? 'اردو' : 'EN'}</span></Link>
      </header>

      <AnimatePresence mode="wait">
        {idx < 0 && (
          <motion.section key="intro" className="tour-cover" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
            <div>
              <span className="pill" style={{ background: meta.soft, color: meta.ink }}>{t(meta.kicker)}</span>
              <h1 className="cover-title" style={{ marginTop: 14 }}>{t(tour.name)}</h1>
              <p className="prose" style={{ marginTop: 14, fontSize: '1.1rem', color: 'var(--ink-2)' }}>{t(tour.intro)}</p>
              <ul>{tour.highlights.map((h, i) => <li key={i}><Ic.check width={18} height={18} /><span>{t(h)}</span></li>)}</ul>
              <div style={{ display: 'flex', gap: 10, marginTop: 26, flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn btn-primary" onClick={() => go(0)} style={{ padding: '.85rem 1.5rem', fontSize: '1.05rem' }}>{t(UI.begin)} <Ic.arrow width={18} height={18} style={{ transform: lang === 'ur' ? 'scaleX(-1)' : undefined }} /></button>
                <span style={{ color: 'var(--muted)', fontSize: '.9rem' }}>{total} {t(UI.steps)} · ~{Math.max(3, Math.round(total * 0.5))} {t(UI.minutes)}</span>
              </div>
            </div>
            <div className="cover-preview" aria-hidden>
              <SimContext.Provider value={{ lang, user, screen: steps[0].screen, sceneKey: 'cover', scene: steps[0].scene ?? {}, modules }}>
                <TourFrame lang={lang} stepKey="cover"><ScreenRouter screen={steps[0].screen} /></TourFrame>
              </SimContext.Provider>
            </div>
          </motion.section>
        )}

        {step && (
          <motion.div key="body" className="tour-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <nav className="tour-chapters" aria-label={t(UI.chapters)}>
              {tour.chapters.map((c) => (
                <div key={c.id}>
                  <h4>{t(c.title)}</h4>
                  {c.steps.map((s) => { const i = steps.findIndex((x) => x.id === s.id); return (
                    <button key={s.id} className={i === idx ? 'active' : i < idx ? 'done' : ''} onClick={() => go(i)} aria-current={i === idx ? 'step' : undefined}>
                      <span className="n">{i < idx ? '✓' : i + 1}</span><span>{t(s.title)}</span>
                    </button>); })}
                </div>
              ))}
            </nav>

            <div style={{ minWidth: 0 }}>
              <SimContext.Provider value={{ lang, user, screen: step.screen, sceneKey: step.id, scene: step.scene ?? {}, modules, navigate, onEvent }}>
                <TourFrame lang={lang} spot={step.spot} stepKey={step.id} pulse={!!step.tryIt && !tried[step.id]}>
                  <ScreenRouter screen={step.screen} />
                </TourFrame>
              </SimContext.Provider>
              <div className="tour-under">
                <span className="live-dot" /> {t(UI.live)}
                <select className="tour-mobile-steps" value={idx} onChange={(e) => go(Number(e.target.value))} aria-label={t(UI.jumpTo)}>
                  {steps.map((s, i) => <option key={s.id} value={i}>{i + 1}. {t(s.title)}</option>)}
                </select>
              </div>
            </div>

            <aside className="tour-panel" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={step.id} initial={{ opacity: 0, x: reduce ? 0 : (lang === 'ur' ? -10 : 10) }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="step-no">{t(step.chapter.title)} · {fmt(t(UI.stepOf), { a: idx + 1, b: total })}</div>
                  <h2>{t(step.title)}</h2>
                  <p className="body">{t(step.body)}</p>
                  {step.tryIt && (
                    <div className={`try ${tried[step.id] ? 'done' : ''}`}>
                      {tried[step.id] ? <Ic.check width={18} height={18} /> : <Ic.play width={16} height={16} />}
                      <span><b>{tried[step.id] ? t(UI.tryDone) : t(UI.tryIt) + ': '}</b>{!tried[step.id] && t(step.tryIt)}</span>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="nav">
                <button className="btn btn-ghost" onClick={prev}>{t(UI.back)}</button>
                <button className="btn btn-primary" onClick={next}>{idx === total - 1 ? t(UI.finish) : t(UI.next)}</button>
              </div>
              <div className="tour-keys"><span className="kbd">←</span><span className="kbd">→</span> {t(UI.keys)}</div>
            </aside>
          </motion.div>
        )}

        {idx >= total && (
          <motion.section key="outro" className="tour-cover" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <div>
              <span className="pill" style={{ background: 'var(--ok-soft)', color: 'var(--ok)' }}>✓ {t(tour.name)}</span>
              <h1 className="cover-title" style={{ marginTop: 14 }}>{t(tour.outro.title)}</h1>
              <p className="prose" style={{ marginTop: 14, fontSize: '1.1rem', color: 'var(--ink-2)' }}>{t(tour.outro.body)}</p>
              <ul>{tour.outro.points.map((h, i) => <li key={i}><Ic.check width={18} height={18} /><span>{t(h)}</span></li>)}</ul>
              <div style={{ display: 'flex', gap: 10, marginTop: 26, flexWrap: 'wrap' }}>
                <Link href={`/${lang}#roles`} className="btn btn-primary">{t(UI.otherRoles)}</Link>
                <button className="btn btn-ghost" onClick={() => go(0)}>{t(UI.restart)}</button>
                <Link href={`/${lang}`} className="btn btn-ghost">{t(UI.backHome)}</Link>
              </div>
            </div>
            <div className="outro-roles">
              {(Object.keys(ROLE_META) as (keyof typeof ROLE_META)[]).filter((r) => r !== tour.id).map((r) => (
                <Link key={r} href={`/${lang}/tour/${r}`} className="role-mini" style={{ ['--rc' as string]: ROLE_META[r].color, ['--rs' as string]: ROLE_META[r].soft }}>
                  <span className="sw" /> <b>{t(ROLE_META[r].name)}</b><span style={{ color: 'var(--muted)' }}>{t(ROLE_META[r].short)}</span>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
