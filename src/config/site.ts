export const siteConfig = {
  name: {
    ar: 'المضياف',
    en: 'Almudyaf',
  },
  tagline: {
    ar: 'وجهتك لمستلزمات المناسبات والحفلات',
    en: 'Your destination for event and party supplies',
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  defaultLocale: 'ar' as const,
  locales: ['ar', 'en'] as const,
  phone: process.env.NEXT_PUBLIC_PHONE || '+966544441752',
  email: process.env.NEXT_PUBLIC_EMAIL || 'karam@almudiyaf.com',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '966544441752',
  pickup: {
    branch_ar: 'فرع المدينة المنورة',
    branch_en: 'Medina Branch',
    address_ar: 'المدينة المنورة، المملكة العربية السعودية',
    address_en: 'Medina, Saudi Arabia',
  },
  vatRate: 0.15,
  rentalDepositRate: 0.2,
} as const;

export type Locale = (typeof siteConfig.locales)[number];
