import { setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { AddressBook } from '@/components/account/address-book';
import { listMyAddresses } from '@/lib/services/address.service';

export default async function AccountAddressesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('account');
  const addresses = await listMyAddresses();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('addresses')}</h1>
      <AddressBook initialAddresses={addresses} />
    </div>
  );
}
