import { ChannelProductPage, generateMetadata as generateChannelMetadata } from '@/components/catalog/channel-product-page';

export const generateMetadata = generateChannelMetadata;

export default async function SaleProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  return <ChannelProductPage params={params} channel="sale" />;
}
