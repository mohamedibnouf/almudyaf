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
  contact: {
    phone: process.env.NEXT_PUBLIC_PHONE || '+966544441752',
    email: process.env.NEXT_PUBLIC_EMAIL || 'karam@almudiyaf.com',
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '966544441752',
  },
  pickup: {
    branch_ar: 'فرع المدينة المنورة',
    branch_en: 'Madinah Branch',
    address_ar: 'المدينة المنورة، المملكة العربية السعودية',
    address_en: 'Madinah, Saudi Arabia',
  },
  vatRate: 0.15,
  rentalDepositRate: 0.1,
  currency: 'SAR',
  delivery: {
    mode: 'flat' as const,
    flatFeeSar: Number(process.env.NEXT_PUBLIC_DELIVERY_FEE_SAR || 50),
    freeThresholdSar: process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD_SAR
      ? Number(process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD_SAR)
      : null,
  },
} as const;

export type Locale = (typeof siteConfig.locales)[number];
