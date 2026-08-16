import { notFound } from 'next/navigation';
import { isLang, LANGS } from '@/lib/i18n';
import { HtmlLang } from '@/components/site/HtmlLang';

export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }
export const dynamicParams = false;

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <><HtmlLang lang={lang} />{children}</>;
}
