import { redirect } from 'next/navigation';

export default async function CheckoutIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/cart`);
}
