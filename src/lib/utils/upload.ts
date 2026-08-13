import { appConfig } from '@/lib/config/app-config';
import { createClient } from '@/lib/supabase/client';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function uploadImage(
  bucket: 'avatars' | 'invitation-covers' | 'galleries' | 'categories' | 'invitation-templates' | 'website-assets',
  file: File,
  folder: string
): Promise<{ url: string } | { error: string }> {
  if (appConfig.isDemoMode) {
    return { error: 'demo-upload' };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: 'invalid-type' };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: 'too-large' };
  }

  const supabase = createClient();
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    return { error: error.message };
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl };
}
