import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  const t = useTranslations();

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
            <p className="text-ivory/70 text-sm leading-relaxed">
              {t('footer.about')}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gold mb-4">{t('footer.services')}</h4>
            <ul className="space-y-2 text-sm text-ivory/70">
              <li><Link href="/about" className="hover:text-gold transition-colors">{t('footer.about')}</Link></li>
              <li><Link href="/#categories" className="hover:text-gold transition-colors">{t('nav.categories')}</Link></li>
              <li><Link href="/designs" className="hover:text-gold transition-colors">{t('nav.designs')}</Link></li>
              <li><Link href="/#how-it-works" className="hover:text-gold transition-colors">{t('nav.howItWorks')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gold mb-4">{t('footer.support')}</h4>
            <ul className="space-y-2 text-sm text-ivory/70">
              <li><Link href="/#faq" className="hover:text-gold transition-colors">{t('nav.faq')}</Link></li>
              <li><Link href="/contact" className="hover:text-gold transition-colors">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gold mb-4">{t('contact.info')}</h4>
            <ul className="space-y-3 text-sm text-ivory/70">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold" />
                <span dir="ltr">+966 544441752</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold" />
                <span>karam@almudiyaf.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold" />
                <span>{t('contact.info')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-ivory/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-ivory/50">
            © {new Date().getFullYear()} {t('common.siteName')}. {t('footer.rights')}
          </p>
          <div className="flex gap-6 text-sm text-ivory/50">
            <Link href="/terms" className="hover:text-gold transition-colors">{t('footer.terms')}</Link>
            <Link href="/privacy" className="hover:text-gold transition-colors">{t('footer.privacy')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
