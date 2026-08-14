import { Tajawal } from 'next/font/google';
import type { Metadata } from 'next';
import './globals.css';

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '700', '800'],
  variable: '--font-tajawal',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Almudyaf | مستلزمات المناسبات والحفلات',
  description: 'استأجر واشترِ مستلزمات المناسبات والحفلات من المضيّاف بسهولة، واختر موعد الاستلام وتابع طلبك حتى يصبح جاهزاً.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

export { tajawal };
