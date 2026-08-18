import { createAdminClient } from '@/lib/supabase/admin';
import { DomainError } from '@/lib/domain/errors';
import { isSupabaseConfigured } from '@/lib/supabase/env';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;
const PROOF_SIGNED_SECONDS = 60 * 60 * 6;

function validateImage(file: File) {
  if (!ALLOWED_TYPES.has(file.type)) throw new DomainError('validation');
  if (file.size <= 0 || file.size > MAX_BYTES) throw new DomainError('validation');
}

function extractStoragePath(bucket: string, stored: string): string | null {
  if (!stored.includes('://') && !stored.startsWith('/')) return stored;
  const markers = [
    `/object/public/${bucket}/`,
    `/object/sign/${bucket}/`,
    `/object/authenticated/${bucket}/`,
  ];
  for (const marker of markers) {
    const index = stored.indexOf(marker);
    if (index >= 0) {
      return decodeURIComponent(stored.slice(index + marker.length).split('?')[0]);
    }
  }
  return null;
}

async function uploadPublic(bucket: string, path: string, file: File): Promise<string> {
  if (!isSupabaseConfigured()) throw new DomainError('validation');
  validateImage(file);
  const client = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await client.storage.from(bucket).upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    console.error('[almudyaf] Storage upload failed');
    throw new DomainError('validation');
  }
  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  return uploadPublic('product-images', `${productId}/${crypto.randomUUID()}.${ext}`, file);
}

export async function uploadDeliveryProof(file: File, taskId: string): Promise<string> {
  if (!isSupabaseConfigured()) throw new DomainError('validation');
  validateImage(file);
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${taskId}/${crypto.randomUUID()}.${ext}`;
  const client = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await client.storage.from('delivery-proof').upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    console.error('[almudyaf] Storage upload failed');
    throw new DomainError('validation');
  }
  return path;
}

export async function resolveDeliveryProofUrl(stored: string | null | undefined): Promise<string | null> {
  if (!stored) return null;
  if (!isSupabaseConfigured()) return stored.startsWith('http') ? stored : null;
  const path = extractStoragePath('delivery-proof', stored) ?? (!stored.includes('://') ? stored : null);
  if (!path) return stored.startsWith('http') ? stored : null;
  const client = createAdminClient();
  const { data, error } = await client.storage.from('delivery-proof').createSignedUrl(path, PROOF_SIGNED_SECONDS);
  if (error || !data?.signedUrl) {
    console.error('[almudyaf] Delivery proof URL failed');
    return null;
  }
  return data.signedUrl;
}

export async function resolveDeliveryProofUrls(stored: string[] | null | undefined): Promise<string[]> {
  const urls = await Promise.all((stored ?? []).map((item) => resolveDeliveryProofUrl(item)));
  return urls.filter((item): item is string => Boolean(item));
}

export async function removeStorageObject(bucket: string, url: string) {
  if (!isSupabaseConfigured()) return;
  const path = extractStoragePath(bucket, url);
  if (!path) return;
  const client = createAdminClient();
  const { error } = await client.storage.from(bucket).remove([path]);
  if (error) console.error('[almudyaf] Storage delete failed');
}
