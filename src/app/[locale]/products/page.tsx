import { redirect } from 'next/navigation';

export default async function ProductsRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; category?: string; operation?: string; sort?: string; event?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const channel = query.operation === 'rental' ? 'rental' : 'sale';
  const search = new URLSearchParams();
  if (query.q) search.set('q', query.q);
  if (query.category) search.set('category', query.category);
  if (query.event) search.set('event', query.event);
  if (query.sort) search.set('sort', query.sort);
  const qs = search.toString();
  redirect(`/${locale}/${channel}${qs ? `?${qs}` : ''}`);
}
