import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '',
    '/products',
    '/categories',
    '/how-it-works',
    '/cart',
    '/track-order',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/rental-policy',
    '/refund-policy',
    '/pickup-policy',
  ];
  return siteConfig.locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${siteConfig.url}/${locale}${page}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: page === '' ? 1 : page === '/products' ? 0.9 : 0.7,
    }))
  );
}
