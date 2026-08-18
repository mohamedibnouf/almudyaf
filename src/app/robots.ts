import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/agent',
        '/account',
        '/checkout',
        '/api/',
        '/ar/admin',
        '/en/admin',
        '/ar/agent',
        '/en/agent',
        '/ar/account',
        '/en/account',
        '/ar/checkout',
        '/en/checkout',
      ],
    },
    sitemap: `${siteConfig.url.replace(/\/$/, '')}/sitemap.xml`,
  };
}
