export const siteConfig = {
  name: {
    ar: 'المضياف',
    en: 'Almudyaf',
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  defaultLocale: 'ar' as const,
  locales: ['ar', 'en'] as const,
  invitationPath: 'i',
} as const;

export type Locale = (typeof siteConfig.locales)[number];
