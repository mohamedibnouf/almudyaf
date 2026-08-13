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
  full_name: 'ضيف التجربة',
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
  full_name: 'مدير التجربة',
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
    subject: 'استفسار عن دعوات الزواج',
    message: 'أرغب في معرفة باقات دعوات الزفاف الرقمية ومدة تجهيز الدعوة.',
    status: 'new',
    created_at: DEMO_NOW,
  },
  {
    id: '77777777-7777-4777-8777-777777777772',
    name: 'سارة الغامدي',
    email: 'sara@example.com',
    phone: '0550002222',
    subject: 'دعوة تخرج',
    message: 'هل يمكن تخصيص قالب التخرج بألوان جامعتنا؟',
    status: 'read',
    created_at: DEMO_NOW,
  },
  {
    id: '77777777-7777-4777-8777-777777777773',
    name: 'خالد الحربي',
    email: 'khaled@example.com',
    phone: null,
    subject: 'فعالية شركة',
    message: 'نبحث عن دعوات رقمية لمناسبة إطلاق منتج في المدينة المنورة.',
    status: 'replied',
    created_at: DEMO_NOW,
  },
];

export const mockSiteSettings: Record<string, Record<string, unknown>> = {
  hero: {
    title_ar: 'لأن كل مناسبة تستحق أن تُروى بطريقة استثنائية',
    title_en: 'Because every occasion deserves to be told exceptionally',
    subtitle_ar: 'منصة سعودية رائدة لإنشاء وإدارة الدعوات الرقمية الفاخرة — من الزواج إلى التخرج وكل احتفال بينهما',
    subtitle_en: 'A leading Saudi platform for creating and managing premium digital invitations — from weddings to graduations and every celebration in between',
  },
  stats: {
    guests: '1000+',
    events: '500+',
    years: '10+',
    support: '24/7',
    guests_label_ar: 'ضيف سعيد',
    guests_label_en: 'Happy Guests',
    events_label_ar: 'مناسبة ناجحة',
    events_label_en: 'Successful Events',
    years_label_ar: 'سنوات من الكرم',
    years_label_en: 'Years of Hospitality',
    support_label_ar: 'خدمة متميزة',
    support_label_en: 'Premium Support',
  },
  how_it_works: {
    steps: [
      { number: 1, title_ar: 'اختر المناسبة', title_en: 'Choose Event', desc_ar: 'حدد نوع مناسبتك من بين مجموعة واسعة من الفئات', desc_en: 'Select your event type from a wide range of categories' },
      { number: 2, title_ar: 'صمّم دعوتك', title_en: 'Design Invitation', desc_ar: 'اختر قالباً فاخراً وخصّص التفاصيل والألوان', desc_en: 'Pick a premium template and customize details and colors' },
      { number: 3, title_ar: 'أرسل الدعوة', title_en: 'Send Invitation', desc_ar: 'شارك الرابط عبر الواتساب أو أضف ضيوفك يدوياً', desc_en: 'Share the link via WhatsApp or add guests manually' },
      { number: 4, title_ar: 'تابع الحضور', title_en: 'Track Attendance', desc_ar: 'راقب تأكيدات الحضور وإحصائيات ضيوفك لحظياً', desc_en: 'Monitor RSVPs and guest statistics in real-time' },
    ],
  },
  features: {
    items: [
      { icon: 'mail', title_ar: 'دعوات رقمية', title_en: 'Digital Invitations', desc_ar: 'تصاميم فاخرة تليق بمناسبتك', desc_en: 'Premium designs worthy of your occasion' },
      { icon: 'users', title_ar: 'إدارة الضيوف', title_en: 'Guest Management', desc_ar: 'قوائم ضيوف ذكية وسهلة الإدارة', desc_en: 'Smart and easy guest list management' },
      { icon: 'check-circle', title_ar: 'تأكيد الحضور', title_en: 'RSVP Tracking', desc_ar: 'متابعة فورية لتأكيدات الحضور', desc_en: 'Real-time guest confirmation tracking' },
      { icon: 'message-circle', title_ar: 'مشاركة واتساب', title_en: 'WhatsApp Sharing', desc_ar: 'شارك دعوتك بنقرة واحدة', desc_en: 'Share your invitation with one tap' },
      { icon: 'palette', title_ar: 'تخصيص كامل', title_en: 'Full Customization', desc_ar: 'ألوان وصور وتفاصيل حسب رغبتك', desc_en: 'Colors, images, and details your way' },
      { icon: 'bar-chart', title_ar: 'إحصائيات الحضور', title_en: 'Attendance Analytics', desc_ar: 'تقارير واضحة عن حالة ضيوفك', desc_en: 'Clear reports on your guest status' },
      { icon: 'layout', title_ar: 'تصاميم متعددة', title_en: 'Multiple Designs', desc_ar: 'مكتبة قوالب فاخرة متجددة', desc_en: 'A growing library of premium templates' },
      { icon: 'smartphone', title_ar: 'متوافق مع الجوال', title_en: 'Mobile Optimized', desc_ar: 'تجربة مثالية على جميع الأجهزة', desc_en: 'Perfect experience on all devices' },
    ],
  },
  cta: {
    title_ar: 'ابدأ رحلة مناسبتك مع المضياف',
    title_en: 'Start Your Event Journey with Almudyaf',
    subtitle_ar: 'انضم إلى آلاف العملاء الذين اختاروا المضياف لجعل مناسباتهم لا تُنسى',
    subtitle_en: 'Join thousands who chose Almudyaf to make their occasions unforgettable',
    button_ar: 'أنشئ دعوتك مجاناً',
    button_en: 'Create Your Invitation Free',
  },
  contact: {
    phone: '+966544441752',
    email: 'karam@almudiyaf.com',
    address_ar: 'المدينة المنورة، المملكة العربية السعودية',
    address_en: 'Medina, Saudi Arabia',
  },
};
