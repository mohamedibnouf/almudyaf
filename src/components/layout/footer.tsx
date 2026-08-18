import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Mail, Phone, MapPin } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { BrandMark } from '@/components/ds/brand-mark';
import { generateWhatsAppShareUrl } from '@/lib/utils/whatsapp';

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="bg-charcoal text-off-white pt-16 pb-28 md:pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BrandMark />
              <span className="font-bold text-xl">{t('common.siteName')}</span>
            </div>
            <p className="text-off-white/70 text-sm leading-relaxed">{t('footer.about')}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gold mb-4">{t('footer.links')}</h4>
            <ul className="space-y-2 text-sm text-off-white/70">
              <li><Link href="/sale" className="hover:text-gold">{t('nav.sale')}</Link></li>
              <li><Link href="/rental" className="hover:text-gold">{t('nav.rental')}</Link></li>
              <li><Link href="/track-order" className="hover:text-gold">{t('nav.track')}</Link></li>
              <li><Link href="/about" className="hover:text-gold">{t('nav.about')}</Link></li>
              <li><Link href="/contact" className="hover:text-gold">{t('nav.contact')}</Link></li>
              <li><Link href="/contact" className="hover:text-gold">{t('footer.branches')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gold mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-2 text-sm text-off-white/70">
              <li><Link href="/terms" className="hover:text-gold">{t('footer.terms')}</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">{t('footer.privacy')}</Link></li>
              <li><Link href="/rental-policy" className="hover:text-gold">{t('footer.rentalPolicy')}</Link></li>
              <li><Link href="/refund-policy" className="hover:text-gold">{t('footer.refundPolicy')}</Link></li>
              <li><Link href="/pickup-policy" className="hover:text-gold">{t('footer.pickupPolicy')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gold mb-4">{t('contact.info')}</h4>
            <ul className="space-y-3 text-sm text-off-white/70">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold" />
                <span dir="ltr">{siteConfig.contact.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold" />
                <span>{siteConfig.contact.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold" />
                <span>{siteConfig.pickup.address_ar}</span>
              </li>
              <li>
                <a className="text-gold hover:underline" href={generateWhatsAppShareUrl('مرحباً، أود الاستفسار عن مستلزمات مناسبة.')}>
                  {t('contact.whatsapp')}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-off-white/10 pt-8 text-sm text-off-white/50">
          © {new Date().getFullYear()} {t('common.siteName')}. {t('footer.rights')}
        </div>
      </div>
    </footer>
  );
}
