export type UserRole = 'user' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'inactive' | 'suspended';
export type InvitationStatus = 'draft' | 'published' | 'archived';
export type RsvpStatus = 'pending' | 'attending' | 'not_attending' | 'maybe';
export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface EventCategory {
  id: string;
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string | null;
  description_en: string | null;
  image_url: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ThemeConfig {
  background?: string;
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  borderStyle?: string;
  pattern?: string;
  layout?: string;
}

export interface InvitationTemplate {
  id: string;
  name_ar: string;
  name_en: string;
  slug: string;
  category_id: string | null;
  preview_image: string | null;
  theme_config: ThemeConfig;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  event_categories?: EventCategory | null;
}

export interface InvitationSettings {
  theme?: ThemeConfig;
  gallery?: string[];
  showCountdown?: boolean;
  showMap?: boolean;
  allowRsvp?: boolean;
}

export interface Invitation {
  id: string;
  owner_id: string;
  category_id: string | null;
  template_id: string | null;
  title: string;
  slug: string;
  host_name: string;
  description: string | null;
  event_date: string | null;
  event_time: string | null;
  location: string | null;
  address: string | null;
  map_url: string | null;
  cover_image: string | null;
  status: InvitationStatus;
  settings: InvitationSettings;
  created_at: string;
  updated_at: string;
  event_categories?: EventCategory | null;
  invitation_templates?: InvitationTemplate | null;
}

export interface Guest {
  id: string;
  invitation_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  rsvp_status: RsvpStatus;
  attendees_count: number;
  notes: string | null;
  invited_at: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvitationView {
  id: string;
  invitation_id: string;
  guest_id: string | null;
  ip_hash: string | null;
  user_agent: string | null;
  viewed_at: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  content_ar: string;
  content_en: string;
  avatar_url: string | null;
  rating: number;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactStatus;
  created_at: string;
}

export interface InvitationAnalytics {
  totalViews: number;
  totalGuests: number;
  confirmed: number;
  declined: number;
  pending: number;
  maybe: number;
  rsvpRate: number;
}
