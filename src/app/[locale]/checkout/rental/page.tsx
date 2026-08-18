import type { Metadata } from 'next';
import ChannelCheckoutPage, { generateCheckoutMetadata } from '@/components/cart/channel-checkout-page';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateCheckoutMetadata(locale, 'rental');
}

export default async function RentalCheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return <ChannelCheckoutPage params={params} channel="rental" />;
}
