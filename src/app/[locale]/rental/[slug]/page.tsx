import { ChannelProductPage, generateMetadata as generateChannelMetadata } from '@/components/catalog/channel-product-page';

export const generateMetadata = generateChannelMetadata;

export default async function RentalProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ start?: string; end?: string }>;
}) {
  return <ChannelProductPage params={params} searchParams={searchParams} channel="rental" />;
}
