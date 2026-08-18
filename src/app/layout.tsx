import { Tajawal } from 'next/font/google';
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import './globals.css';

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '700', '800'],
  variable: '--font-tajawal',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: 'المضياف | مستلزمات المناسبات شراء وتأجير',
  description:
    'المضياف يوفر مستلزمات المناسبات والحفلات للشراء والتأجير، مع إمكانية التوصيل أو الاستلام من المعرض.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

export { tajawal };
