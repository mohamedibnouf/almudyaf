import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth/session';
import { pageRange, PAGE_SIZE } from '@/lib/utils/pagination';
import type { Guest, Invitation, InvitationAnalytics } from '@/types/database';
import type { Profile, ContactMessage, EventCategory, InvitationTemplate, FAQ, Testimonial } from '@/types/database';

export async function getUserInvitations(page = 1): Promise<{ data: Invitation[]; count: number }> {
  const profile = await getProfile();
  if (!profile) return { data: [], count: 0 };

  const { from, to } = pageRange(page);
  const supabase = await createClient();
  const { data, count } = await supabase
    .from('invitations')
    .select('*, event_categories(*), invitation_templates(*)', { count: 'exact' })
    .eq('owner_id', profile.id)
    .order('created_at', { ascending: false })
    .range(from, to);
  return { data: (data as Invitation[]) || [], count: count || 0 };
}

export async function getInvitationById(id: string): Promise<Invitation | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('invitations')
    .select('*, event_categories(*), invitation_templates(*)')
    .eq('id', id)
    .single();
  return data as Invitation | null;
}

export async function getInvitationGuests(invitationId: string): Promise<Guest[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('guests')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('created_at', { ascending: false });
  return data || [];
}

export async function getInvitationAnalytics(invitationId: string): Promise<InvitationAnalytics> {
  const supabase = await createClient();

  const [guestsRes, viewsRes] = await Promise.all([
    supabase.from('guests').select('rsvp_status, attendees_count').eq('invitation_id', invitationId),
    supabase.from('invitation_views').select('id', { count: 'exact' }).eq('invitation_id', invitationId),
  ]);

  const guests = guestsRes.data || [];
  const confirmed = guests.filter((g) => g.rsvp_status === 'attending').length;
  const declined = guests.filter((g) => g.rsvp_status === 'not_attending').length;
  const pending = guests.filter((g) => g.rsvp_status === 'pending').length;
  const maybe = guests.filter((g) => g.rsvp_status === 'maybe').length;
  const totalGuests = guests.length;
  const responded = confirmed + declined + maybe;
  const rsvpRate = totalGuests > 0 ? Math.round((responded / totalGuests) * 100) : 0;

  return {
    totalViews: viewsRes.count || 0,
    totalGuests,
    confirmed,
    declined,
    pending,
    maybe,
    rsvpRate,
  };
}

export async function getDashboardStats() {
  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const { data: invitations } = await supabase
    .from('invitations')
    .select('id')
    .eq('owner_id', profile.id);

  const invitationIds = invitations?.map((i) => i.id) || [];
  if (invitationIds.length === 0) {
    return { invitations: 0, totalGuests: 0, confirmed: 0, pending: 0, views: 0 };
  }

  const [guestsRes, viewsRes] = await Promise.all([
    supabase.from('guests').select('rsvp_status').in('invitation_id', invitationIds),
    supabase.from('invitation_views').select('id', { count: 'exact' }).in('invitation_id', invitationIds),
  ]);

  const guests = guestsRes.data || [];
  return {
    invitations: invitationIds.length,
    totalGuests: guests.length,
    confirmed: guests.filter((g) => g.rsvp_status === 'attending').length,
    pending: guests.filter((g) => g.rsvp_status === 'pending').length,
    views: viewsRes.count || 0,
  };
}

export async function getAdminStats() {
  const supabase = await createClient();

  const [users, invitations, guests, views] = await Promise.all([
    supabase.from('profiles').select('id, status', { count: 'exact' }),
    supabase.from('invitations').select('id', { count: 'exact' }),
    supabase.from('guests').select('rsvp_status'),
    supabase.from('invitation_views').select('id', { count: 'exact' }),
  ]);

  const guestList = guests.data || [];
  const responded = guestList.filter((g) => g.rsvp_status !== 'pending').length;
  const rsvpRate = guestList.length > 0 ? Math.round((responded / guestList.length) * 100) : 0;

  return {
    totalUsers: users.count || 0,
    activeUsers: users.data?.filter((u) => u.status === 'active').length || 0,
    totalInvitations: invitations.count || 0,
    totalGuests: guestList.length,
    totalViews: views.count || 0,
    rsvpRate,
  };
}

export async function getUserGuests(page = 1, search = '', status = '') {
  const profile = await getProfile();
  if (!profile) return { data: [] as Guest[], count: 0 };

  const supabase = await createClient();
  const { data: invitations } = await supabase
    .from('invitations')
    .select('id')
    .eq('owner_id', profile.id);
  const ids = invitations?.map((i) => i.id) || [];
  if (ids.length === 0) return { data: [], count: 0 };

  const { from, to } = pageRange(page);
  let query = supabase
    .from('guests')
    .select('*', { count: 'exact' })
    .in('invitation_id', ids)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }
  if (status) {
    query = query.eq('rsvp_status', status);
  }

  const { data, count } = await query;
  return { data: (data as Guest[]) || [], count: count || 0 };
}

export async function listAdminUsers(page = 1, search = '') {
  const { from, to } = pageRange(page);
  const supabase = await createClient();
  let query = supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  if (search) query = query.ilike('full_name', `%${search}%`);
  const { data, count } = await query;
  return { data: (data as Profile[]) || [], count: count || 0 };
}

export async function listAdminInvitations(page = 1) {
  const { from, to } = pageRange(page);
  const supabase = await createClient();
  const { data, count } = await supabase
    .from('invitations')
    .select('*, event_categories(*)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  return { data: (data as Invitation[]) || [], count: count || 0 };
}

export async function listAdminMessages(page = 1) {
  const { from, to } = pageRange(page);
  const supabase = await createClient();
  const { data, count } = await supabase
    .from('contact_messages')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  return { data: (data as ContactMessage[]) || [], count: count || 0 };
}

export async function listAdminCategories() {
  const supabase = await createClient();
  const { data } = await supabase.from('event_categories').select('*').order('sort_order');
  return (data as EventCategory[]) || [];
}

export async function listAdminTemplates() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('invitation_templates')
    .select('*, event_categories(*)')
    .order('created_at', { ascending: false });
  return (data as InvitationTemplate[]) || [];
}

export async function listAdminFaqs() {
  const supabase = await createClient();
  const { data } = await supabase.from('faqs').select('*').order('sort_order');
  return (data as FAQ[]) || [];
}

export async function listAdminTestimonials() {
  const supabase = await createClient();
  const { data } = await supabase.from('testimonials').select('*').order('sort_order');
  return (data as Testimonial[]) || [];
}

export { PAGE_SIZE };
