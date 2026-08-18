import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 10);

export function generateSlug(title?: string, prefix = 'item'): string {
  if (title) {
    const base = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 40);
    if (base.length >= 3) {
      return `${base}-${nanoid(6)}`;
    }
  }
  return `${prefix}-${nanoid(12)}`;
}

export function generateOrderNumber(sequence: number, year = new Date().getFullYear()): string {
  return `ALM-${year}-${String(sequence).padStart(6, '0')}`;
}

export function parseOrderSequence(orderNumber: string): number {
  const parts = orderNumber.split('-');
  return Number(parts[2] || 0);
}
