import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 10);

export function generateInvitationSlug(title?: string): string {
  if (title) {
    const base = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 30);
    if (base.length >= 3) {
      return `${base}-${nanoid(6)}`;
    }
  }
  return `invitation-${nanoid(12)}`;
}
