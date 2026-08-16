'use client';
import { useLayoutEffect } from 'react';
import type { Lang } from '@/lib/i18n';
/** Sets <html lang dir> for the active locale (root layout is shared). */
export function HtmlLang({ lang }: { lang: Lang }) {
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);
  return null;
}
