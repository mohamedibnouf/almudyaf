import { Truck, Store, Package, CalendarDays } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function TrustStrip() {
  const t = useTranslations('hero');
  const items = [
    { icon: Truck, label: t('trustDelivery') },
    { icon: Store, label: t('trustPickup') },
    { icon: Package, label: t('trustPrep') },
    { icon: CalendarDays, label: t('trustDates') },
  ];

  return (
    <section className="border-y border-border bg-sand" aria-label={t('trustStrip')}>
      <ul className="container mx-auto px-4 py-6 md:py-8 grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {items.map((item) => (
          <li key={item.label} className="flex items-start gap-3 min-h-11">
            <item.icon className="w-5 h-5 text-gold-dark mt-0.5 shrink-0" aria-hidden />
            <span className="text-sm font-medium leading-snug">{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
