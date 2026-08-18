import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

const PUBLIC_PATHS = ['', '/sale', '/rental', '/about', '/contact', '/track-order'];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, '');
  return siteConfig.locales.flatMap((locale) =>
    PUBLIC_PATHS.map((path) => ({
      url: `${base}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: path === '' ? 'daily' : 'weekly',
      priority: path === '' ? 1 : 0.8,
    }))
  );
}
