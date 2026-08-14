import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MarketingShell } from '@/components/layout/marketing-shell';
import { SectionHeader } from '@/components/ui/section-header';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default async function HowItWorksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const th = await getTranslations('how');
  const t = await getTranslations('sections');
  const steps = [
    { title: th('s1t'), desc: th('s1d') },
    { title: th('s2t'), desc: th('s2d') },
    { title: th('s3t'), desc: th('s3d') },
    { title: th('s4t'), desc: th('s4d') },
  ];

  return (
    <MarketingShell>
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <SectionHeader title={t('howItWorks')} subtitle={t('howItWorksDesc')} />
        <ol className="space-y-6">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-3xl border border-border bg-card p-6 flex gap-4">
              <span className="w-10 h-10 rounded-full gold-gradient text-charcoal font-bold flex items-center justify-center shrink-0">
                {index + 1}
              </span>
              <div>
                <h2 className="font-semibold text-lg mb-1">{step.title}</h2>
                <p className="text-muted-foreground">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Link href="/products"><Button>{locale === 'ar' ? 'تصفح المنتجات' : 'Browse products'}</Button></Link>
        </div>
      </div>
    </MarketingShell>
  );
}
