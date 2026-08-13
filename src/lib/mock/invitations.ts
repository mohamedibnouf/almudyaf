import type { Invitation } from '@/types/database';
import { mockEventCategories } from '@/lib/mock/event-categories';
import { mockInvitationTemplates } from '@/lib/mock/invitation-templates';
import {
  DEMO_CATEGORY_IDS,
  DEMO_INVITATION_IDS,
  DEMO_NOW,
  DEMO_PROFILE_ID,
  DEMO_TEMPLATE_IDS,
} from '@/lib/mock/ids';

function category(id: string) {
  return mockEventCategories.find((item) => item.id === id) || null;
}

function template(id: string) {
  return mockInvitationTemplates.find((item) => item.id === id) || null;
}

export const mockInvitations: Invitation[] = [
  {
    id: DEMO_INVITATION_IDS.wedding,
    owner_id: DEMO_PROFILE_ID,
    category_id: DEMO_CATEGORY_IDS.wedding,
    template_id: DEMO_TEMPLATE_IDS.goldenLuxury,
    title: 'حفل زفاف سارة وأحمد',
    slug: 'demo-wedding',
    host_name: 'عائلة العتيبي',
    description: 'يسعدنا دعوتكم لمشاركة أفراحنا في ليلة لا تُنسى، على أصول الكرم السعودي.',
    event_date: '2026-11-20',
    event_time: '19:00:00',
    location: 'قاعة النخيل',
    address: 'المدينة المنورة، المملكة العربية السعودية',
    map_url: null,
    cover_image: null,
    status: 'published',
    settings: {
      showCountdown: true,
      showMap: false,
      allowRsvp: true,
      theme: template(DEMO_TEMPLATE_IDS.goldenLuxury)?.theme_config,
    },
    created_at: DEMO_NOW,
    updated_at: DEMO_NOW,
    event_categories: category(DEMO_CATEGORY_IDS.wedding),
    invitation_templates: template(DEMO_TEMPLATE_IDS.goldenLuxury),
  },
  {
    id: DEMO_INVITATION_IDS.graduation,
    owner_id: DEMO_PROFILE_ID,
    category_id: DEMO_CATEGORY_IDS.graduation,
    template_id: DEMO_TEMPLATE_IDS.graduationShine,
    title: 'حفل تخرج ريم',
    slug: 'demo-graduation',
    host_name: 'ريم الدوسري',
    description: 'بعد سنوات من الجد والاجتهاد، أدعوكم لمشاركة فرحة التخرج.',
    event_date: '2026-09-12',
    event_time: '18:30:00',
    location: 'جامعة طيبة',
    address: 'المدينة المنورة',
    map_url: null,
    cover_image: null,
    status: 'published',
    settings: {
      showCountdown: true,
      allowRsvp: true,
      theme: template(DEMO_TEMPLATE_IDS.graduationShine)?.theme_config,
    },
    created_at: DEMO_NOW,
    updated_at: DEMO_NOW,
    event_categories: category(DEMO_CATEGORY_IDS.graduation),
    invitation_templates: template(DEMO_TEMPLATE_IDS.graduationShine),
  },
  {
    id: DEMO_INVITATION_IDS.birthday,
    owner_id: DEMO_PROFILE_ID,
    category_id: DEMO_CATEGORY_IDS.birthday,
    template_id: DEMO_TEMPLATE_IDS.birthdayJoy,
    title: 'عيد ميلاد ليان',
    slug: 'demo-birthday',
    host_name: 'عائلة الشمري',
    description: 'انضموا إلينا للاحتفال بعيد ميلاد ليان في أمسية دافئة مليئة بالفرح.',
    event_date: '2026-08-28',
    event_time: '17:00:00',
    location: 'منزل العائلة',
    address: 'المدينة المنورة',
    map_url: null,
    cover_image: null,
    status: 'published',
    settings: {
      showCountdown: true,
      allowRsvp: true,
      theme: template(DEMO_TEMPLATE_IDS.birthdayJoy)?.theme_config,
    },
    created_at: DEMO_NOW,
    updated_at: DEMO_NOW,
    event_categories: category(DEMO_CATEGORY_IDS.birthday),
    invitation_templates: template(DEMO_TEMPLATE_IDS.birthdayJoy),
  },
];
