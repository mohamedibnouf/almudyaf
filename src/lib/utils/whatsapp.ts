export function generateWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function generateInvitationShareMessage(
  title: string,
  hostName: string,
  url: string,
  locale: 'ar' | 'en'
): string {
  if (locale === 'ar') {
    return `🎉 دعوة خاصة\n\n${title}\n${hostName} يدعوكم للحضور\n\n${url}`;
  }
  return `🎉 Special Invitation\n\n${title}\n${hostName} invites you\n\n${url}`;
}
