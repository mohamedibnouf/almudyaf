import { notFound, redirect } from 'next/navigation';
import { getProductBySlug } from '@/lib/services/product.service';

export default async function ProductSlugRedirectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  redirect(`/${locale}/${product.offering_type}/${product.slug}`);
}
