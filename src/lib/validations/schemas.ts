import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'passwordMatch',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'passwordMatch',
  path: ['confirmPassword'],
});

export const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(3),
  message: z.string().min(10),
});

export const invitationSchema = z.object({
  title: z.string().min(2),
  host_name: z.string().min(2),
  description: z.string().optional(),
  event_date: z.string().optional(),
  event_time: z.string().optional(),
  location: z.string().optional(),
  address: z.string().optional(),
  map_url: z.string().url().optional().or(z.literal('')),
  category_id: z.string().uuid().optional().nullable(),
  template_id: z.string().uuid().optional().nullable(),
  cover_image: z.string().optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
});

export const guestSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  rsvp_status: z.enum(['pending', 'attending', 'not_attending', 'maybe']).optional(),
  attendees_count: z.number().int().min(0).optional(),
  notes: z.string().optional(),
});

export const rsvpSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  rsvp_status: z.enum(['attending', 'not_attending', 'maybe']),
  attendees_count: z.number().int().min(1).optional(),
  notes: z.string().optional(),
});

export const profileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  avatar_url: z.string().optional(),
});

export const categorySchema = z.object({
  name_ar: z.string().min(2),
  name_en: z.string().min(2),
  slug: z.string().min(2),
  description_ar: z.string().optional(),
  description_en: z.string().optional(),
  icon: z.string().optional(),
  image_url: z.string().optional(),
  is_active: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export const templateSchema = z.object({
  name_ar: z.string().min(2),
  name_en: z.string().min(2),
  slug: z.string().min(2),
  category_id: z.string().uuid().optional().nullable(),
  preview_image: z.string().optional(),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export const testimonialSchema = z.object({
  name: z.string().min(2),
  role: z.string().optional(),
  content_ar: z.string().min(2),
  content_en: z.string().min(2),
  rating: z.number().int().min(1).max(5),
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export const faqSchema = z.object({
  question_ar: z.string().min(2),
  question_en: z.string().min(2),
  answer_ar: z.string().min(2),
  answer_en: z.string().min(2),
  is_active: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type InvitationInput = z.infer<typeof invitationSchema>;
export type GuestInput = z.infer<typeof guestSchema>;
export type RsvpInput = z.infer<typeof rsvpSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
