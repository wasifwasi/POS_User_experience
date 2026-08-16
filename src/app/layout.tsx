import type { Metadata } from 'next';
import { Bricolage_Grotesque, Noto_Nastaliq_Urdu } from 'next/font/google';
import './globals.css';
import '@/components/sim/sim.css';
import '@/components/tour/tour.css';
import '@/components/site/site.css';

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap', axes: ['opsz', 'wdth'] });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ['arabic'], variable: '--font-nastaliq', display: 'swap', weight: ['400', '500', '600', '700'] });

export const metadata: Metadata = {
  title: 'Yarstack Ledger — Guided Tour',
  description: 'See exactly how Yarstack Ledger works for owners, cashiers and setup — in English and Urdu.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${nastaliq.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
