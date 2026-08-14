import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Mail, Phone, MapPin } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { generateWhatsAppShareUrl } from '@/lib/utils/whatsapp';

export function Footer() {
  const t = useTranslations();
  const wa = generateWhatsAppShareUrl(
    t('footer.whatsappHello', { name: siteConfig.name.ar })
  );

  return (
    <footer className="bg-charcoal text-ivory pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg gold-gradient flex items-center justify-center">
                <span className="text-charcoal font-bold text-lg">م</span>
              </div>
              <span className="font-bold text-xl">{t('common.siteName')}</span>
            </div>
            <p className="text-ivory/70 text-sm leading-relaxed">{t('footer.aboutText')}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gold mb-4">{t('footer.important')}</h4>
            <ul className="space-y-2 text-sm text-ivory/70">
              <li><Link href="/about" className="hover:text-gold">{t('footer.about')}</Link></li>
              <li><Link href="/products" className="hover:text-gold">{t('nav.products')}</Link></li>
              <li><Link href="/track-order" className="hover:text-gold">{t('nav.track')}</Link></li>
              <li><Link href="/contact" className="hover:text-gold">{t('nav.contact')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gold mb-4">{t('footer.support')}</h4>
            <ul className="space-y-2 text-sm text-ivory/70">
              <li><Link href="/rental-policy" className="hover:text-gold">{t('footer.rentalPolicy')}</Link></li>
              <li><Link href="/refund-policy" className="hover:text-gold">{t('footer.refundPolicy')}</Link></li>
              <li><Link href="/pickup-policy" className="hover:text-gold">{t('footer.pickupPolicy')}</Link></li>
              <li><Link href="/terms" className="hover:text-gold">{t('footer.terms')}</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">{t('footer.privacy')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gold mb-4">{t('contact.info')}</h4>
            <ul className="space-y-3 text-sm text-ivory/70">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold" />
                <span dir="ltr">{siteConfig.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold" />
                <span>{siteConfig.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold" />
                <span>{siteConfig.pickup.address_ar}</span>
              </li>
              <li>
                <a href={wa} target="_blank" rel="noreferrer" className="text-gold hover:underline">
                  {t('common.whatsapp')}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-ivory/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-ivory/50">© {new Date().getFullYear()} {t('common.siteName')}. {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
}
