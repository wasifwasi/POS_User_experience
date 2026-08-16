import type { Lang } from '@/lib/i18n';
import { Landing } from '@/components/site/Landing';

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return <Landing lang={lang} />;
}
