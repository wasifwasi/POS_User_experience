import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import type { Lang } from '@/lib/i18n';
import { LANGS } from '@/lib/i18n';
import { TOURS, ROLE_IDS } from '@/content';
import type { RoleId } from '@/lib/types';
import { TourPlayer } from '@/components/tour/TourPlayer';

export function generateStaticParams() { return LANGS.flatMap((lang) => ROLE_IDS.map((role) => ({ lang, role }))); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; role: string }> }): Promise<Metadata> {
  const { lang, role } = await params;
  const tour = TOURS[role as RoleId];
  return { title: tour ? `${tour.name[lang]} — Yarstack Ledger` : 'Yarstack Ledger' };
}

export default async function TourPage({ params }: { params: Promise<{ lang: Lang; role: string }> }) {
  const { lang, role } = await params;
  const tour = TOURS[role as RoleId];
  if (!tour) notFound();
  return <TourPlayer tour={tour} lang={lang} />;
}
