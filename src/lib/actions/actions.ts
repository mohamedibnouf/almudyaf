'use server';

import { createClient } from '@/lib/supabase/server';
import { contactSchema, invitationSchema, guestSchema, profileSchema } from '@/lib/validations/schemas';
import { generateInvitationSlug } from '@/lib/utils/slug';
import { getProfile } from '@/lib/auth/session';
import { revalidatePath } from 'next/cache';

export async function submitContact(formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    phone: (formData.get('phone') as string) || undefined,
    subject: formData.get('subject') as string,
    message: formData.get('message') as string,
  };

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.from('contact_messages').insert(parsed.data);
  if (error) return { error: error.message };
  return { success: true };
}

export async function createInvitation(formData: FormData) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const raw = {
    title: formData.get('title') as string,
    host_name: formData.get('host_name') as string,
    description: (formData.get('description') as string) || undefined,
    event_date: (formData.get('event_date') as string) || undefined,
    event_time: (formData.get('event_time') as string) || undefined,
    location: (formData.get('location') as string) || undefined,
    address: (formData.get('address') as string) || undefined,
    map_url: (formData.get('map_url') as string) || undefined,
    category_id: (formData.get('category_id') as string) || null,
    template_id: (formData.get('template_id') as string) || null,
    cover_image: (formData.get('cover_image') as string) || undefined,
    status: 'draft' as const,
  };

  const parsed = invitationSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };

  const slug = generateInvitationSlug(parsed.data.title);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('invitations')
    .insert({ ...parsed.data, owner_id: profile.id, slug })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath('/dashboard/invitations');
  return { success: true, data };
}

export async function updateInvitation(id: string, formData: FormData) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const raw = {
    title: formData.get('title') as string,
    host_name: formData.get('host_name') as string,
    description: (formData.get('description') as string) || undefined,
    event_date: (formData.get('event_date') as string) || undefined,
    event_time: (formData.get('event_time') as string) || undefined,
    location: (formData.get('location') as string) || undefined,
    address: (formData.get('address') as string) || undefined,
    map_url: (formData.get('map_url') as string) || undefined,
    category_id: (formData.get('category_id') as string) || null,
    template_id: (formData.get('template_id') as string) || null,
    cover_image: (formData.get('cover_image') as string) || undefined,
    status: (formData.get('status') as 'draft' | 'published' | 'archived') || undefined,
  };

  const parsed = invitationSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('invitations')
    .update(parsed.data)
    .eq('id', id)
    .eq('owner_id', profile.id);

  if (error) return { error: error.message };
  revalidatePath('/dashboard/invitations');
  return { success: true };
}

export async function deleteInvitation(id: string) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('invitations')
    .delete()
    .eq('id', id)
    .eq('owner_id', profile.id);

  if (error) return { error: error.message };
  revalidatePath('/dashboard/invitations');
  return { success: true };
}

export async function duplicateInvitation(id: string) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const supabase = await createClient();
  const { data: original, error: fetchError } = await supabase
    .from('invitations')
    .select('*')
    .eq('id', id)
    .eq('owner_id', profile.id)
    .single();

  if (fetchError || !original) return { error: 'not-found' };

  const slug = generateInvitationSlug(original.title);
  const { data, error } = await supabase
    .from('invitations')
    .insert({
      owner_id: profile.id,
      category_id: original.category_id,
      template_id: original.template_id,
      title: `${original.title} (copy)`,
      slug,
      host_name: original.host_name,
      description: original.description,
      event_date: original.event_date,
      event_time: original.event_time,
      location: original.location,
      address: original.address,
      map_url: original.map_url,
      cover_image: original.cover_image,
      status: 'draft',
      settings: original.settings,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath('/dashboard/invitations');
  return { success: true, data };
}

export async function createGuest(formData: FormData) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const raw = {
    invitation_id: formData.get('invitation_id') as string,
    name: formData.get('name') as string,
    phone: (formData.get('phone') as string) || undefined,
    email: (formData.get('email') as string) || undefined,
    notes: (formData.get('notes') as string) || undefined,
  };

  const parsed = guestSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.from('guests').insert({
    ...parsed.data,
    invitation_id: raw.invitation_id,
    invited_at: new Date().toISOString(),
  });

  if (error) return { error: error.message };
  revalidatePath('/dashboard/guests');
  return { success: true };
}

export async function updateGuest(id: string, formData: FormData) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const raw = {
    name: formData.get('name') as string,
    phone: (formData.get('phone') as string) || undefined,
    email: (formData.get('email') as string) || undefined,
    notes: (formData.get('notes') as string) || undefined,
    rsvp_status: (formData.get('rsvp_status') as 'pending' | 'attending' | 'not_attending' | 'maybe') || undefined,
  };

  const parsed = guestSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase.from('guests').update(parsed.data).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/dashboard/guests');
  return { success: true };
}

export async function deleteGuest(id: string) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const supabase = await createClient();
  const { error } = await supabase.from('guests').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/dashboard/guests');
  return { success: true };
}

export async function updateProfile(formData: FormData) {
  const profile = await getProfile();
  if (!profile) return { error: 'unauthorized' };

  const raw = {
    full_name: formData.get('full_name') as string,
    phone: (formData.get('phone') as string) || undefined,
    avatar_url: (formData.get('avatar_url') as string) || undefined,
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { error: 'validation' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update(parsed.data)
    .eq('id', profile.id);

  if (error) return { error: error.message };
  revalidatePath('/dashboard/profile');
  return { success: true };
}

export async function recordInvitationView(invitationId: string) {
  const supabase = await createClient();
  await supabase.from('invitation_views').insert({ invitation_id: invitationId });
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
