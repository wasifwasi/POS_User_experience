'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { Lang } from '@/lib/i18n';

const W = 1180, H = 740;
type Rect = { x: number; y: number; w: number; h: number };

/**
 * Renders the 1180×740 simulated app scaled to fit its container and draws a
 * spotlight around the element carrying data-spot={spot}. The dim overlay is
 * pointer-events:none so the sim stays fully clickable.
 */
export function TourFrame({ children, spot, lang, stepKey, pulse }: { children: ReactNode; spot?: string; lang: Lang; stepKey: string; pulse?: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [rect, setRect] = useState<Rect | null>(null);
  const reduce = useReducedMotion();

  // fit
  useLayoutEffect(() => {
    const el = outer.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / W)));
    ro.observe(el); setScale(Math.min(1, el.clientWidth / W));
    return () => ro.disconnect();
  }, []);

  // measure spot (poll — sim state changes move things and this is cheap)
  useEffect(() => {
    let raf = 0; let alive = true; let scrolled = false;
    const measure = () => {
      if (!alive) return;
      const host = inner.current;
      if (!host || !spot) { setRect(null); return; }
      const target = host.querySelector<HTMLElement>(`[data-spot="${spot}"]`);
      if (!target) { setRect(null); return; }
      if (!scrolled) { scrolled = true; try { target.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch { /* ignore */ } }
      const hb = host.getBoundingClientRect();
      const tb = target.getBoundingClientRect();
      const next = { x: (tb.left - hb.left) / scale, y: (tb.top - hb.top) / scale, w: tb.width / scale, h: tb.height / scale };
      setRect((prev) => (prev && Math.abs(prev.x - next.x) < .5 && Math.abs(prev.y - next.y) < .5 && Math.abs(prev.w - next.w) < .5 && Math.abs(prev.h - next.h) < .5 ? prev : next));
    };
    const loop = () => { measure(); raf = window.setTimeout(loop, 200) as unknown as number; };
    loop();
    return () => { alive = false; window.clearTimeout(raf); };
  }, [spot, scale, stepKey]);

  const pad = 6;
  const hole = rect ? { x: Math.max(0, rect.x - pad), y: Math.max(0, rect.y - pad), w: Math.min(W, rect.w + pad * 2), h: Math.min(H, rect.h + pad * 2) } : null;

  return (
    <div ref={outer} className="tour-frame-outer" style={{ height: H * scale }}>
      <div className="tour-frame-inner" style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <div ref={inner} className="sim" dir={lang === 'ur' ? 'rtl' : 'ltr'} lang={lang}>
          {children}
        </div>
        {/* overlay */}
        <svg className="tour-overlay" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <defs>
            <mask id="spot-mask">
              <rect width={W} height={H} fill="white" />
              <AnimatePresence>
                {hole && (
                  <motion.rect key="hole" initial={false} animate={{ x: hole.x, y: hole.y, width: hole.w, height: hole.h }}
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 32 }} rx={10} fill="black" />
                )}
              </AnimatePresence>
            </mask>
          </defs>
          <AnimatePresence>
            {hole && (
              <motion.rect key="dim" width={W} height={H} fill="oklch(0.2 0.02 50)" mask="url(#spot-mask)"
                initial={{ opacity: 0 }} animate={{ opacity: 0.45 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.35 }} />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {hole && (
              <motion.rect key="ring" initial={false} animate={{ x: hole.x, y: hole.y, width: hole.w, height: hole.h }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 32 }}
                rx={10} fill="none" stroke="oklch(0.65 0.19 45)" strokeWidth={3} className={pulse ? 'tour-ring pulse' : 'tour-ring'} />
            )}
          </AnimatePresence>
        </svg>
      </div>
    </div>
  );
}
