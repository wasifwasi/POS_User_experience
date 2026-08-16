export type Lang = 'en' | 'ur';
export const LANGS: Lang[] = ['en', 'ur'];
export type L = { en: string; ur: string };

export function isLang(x: string): x is Lang {
  return x === 'en' || x === 'ur';
}
export function dir(lang: Lang): 'ltr' | 'rtl' {
  return lang === 'ur' ? 'rtl' : 'ltr';
}
/** Pick a language from a bilingual string pair. */
export function pick(l: L | string, lang: Lang): string {
  return typeof l === 'string' ? l : l[lang];
}
export const other = (lang: Lang): Lang => (lang === 'en' ? 'ur' : 'en');

/** Currency formatting used by the simulated screens (PKR, no decimals). */
export function money(n: number, lang: Lang = 'en'): string {
  const v = Math.round(n).toLocaleString('en-US');
  return lang === 'ur' ? `${v} روپے` : `Rs ${v}`;
}
