import type { ContactMessage, Profile } from '@/types/database';
import {
  DEMO_ADMIN_ID,
  DEMO_ADMIN_USER_ID,
  DEMO_NOW,
  DEMO_PROFILE_ID,
  DEMO_USER_ID,
} from '@/lib/mock/ids';

export const demoUserProfile: Profile = {
  id: DEMO_PROFILE_ID,
  user_id: DEMO_USER_ID,
  full_name: 'محمد أحمد',
  phone: '0544441752',
  avatar_url: null,
  role: 'user',
  status: 'active',
  created_at: DEMO_NOW,
  updated_at: DEMO_NOW,
};

export const demoAdminProfile: Profile = {
  id: DEMO_ADMIN_ID,
  user_id: DEMO_ADMIN_USER_ID,
  full_name: 'مدير المضياف',
  phone: '0544441752',
  avatar_url: null,
  role: 'admin',
  status: 'active',
  created_at: DEMO_NOW,
  updated_at: DEMO_NOW,
};

export const mockProfiles: Profile[] = [
  demoUserProfile,
  demoAdminProfile,
  {
    id: '00000000-0000-4000-8000-000000000010',
    user_id: '00000000-0000-4000-8000-000000000011',
    full_name: 'نورة العتيبي',
    phone: '0551110000',
    avatar_url: null,
    role: 'user',
    status: 'active',
    created_at: DEMO_NOW,
    updated_at: DEMO_NOW,
  },
];

export const mockContactMessages: ContactMessage[] = [
  {
    id: '77777777-7777-4777-8777-777777777771',
    name: 'ماجد العوفي',
    email: 'majed@example.com',
    phone: '0550001111',
    subject: 'تأجير كراسي لزفاف',
    message: 'أرغب في تأجير 80 كرسياً ملكياً و10 طاولات ليوم 20 أغسطس، هل الكمية متاحة؟',
    status: 'new',
    created_at: DEMO_NOW,
  },
  {
    id: '77777777-7777-4777-8777-777777777772',
    name: 'سارة الغامدي',
    email: 'sara@example.com',
    phone: '0550002222',
    subject: 'موعد الاستلام',
    message: 'هل يمكن استلام طلب الضيافة بعد العصر يوم الخميس؟',
    status: 'read',
    created_at: DEMO_NOW,
  },
];

export const mockSiteSettings: Record<string, Record<string, unknown>> = {
  hero: {
    title_ar: 'كل ما تحتاجه لمناسبتك في مكان واحد',
    title_en: 'Everything your occasion needs, in one place',
    subtitle_ar: 'استأجر أو اشترِ مستلزمات مناسبتك بسهولة، واختر موعد الاستلام ودع الباقي علينا.',
    subtitle_en: 'Rent or buy your event supplies with ease, choose a pickup time, and leave the rest to us.',
  },
  contact: {
    phone: '+966544441752',
    email: 'karam@almudiyaf.com',
    address_ar: 'المدينة المنورة، المملكة العربية السعودية',
    address_en: 'Medina, Saudi Arabia',
    whatsapp: '966544441752',
  },
  pickup: {
    branch_ar: 'فرع المدينة المنورة',
    branch_en: 'Medina Branch',
    hours_ar: 'يومياً من 10 صباحاً حتى 10 مساءً',
    hours_en: 'Daily from 10 AM to 10 PM',
  },
  vat: { rate: 0.15 },
  rental: { deposit_rate: 0.2 },
};
