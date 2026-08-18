import '../globals.css';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { NextIntlClientProvider } from 'next-intl';
import { routing } from '@/i18n/routing';
import { display, body, mono } from '@/lib/fonts';
import Header from '@/components/Header';
import { SITE_URL } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const isEn = locale === 'en';

  return {
    metadataBase: new URL(SITE_URL),
    title: isEn
      ? 'ConsoleTimeline — The complete history of game consoles'
      : "ConsoleTimeline — l'historique complet des consoles de jeu",
    description: isEn
      ? 'The complete history of game consoles, brand by brand.'
      : "L'historique complet des consoles de jeu, marque par marque.",
    alternates: {
      canonical: `/${locale}`,
      languages: { en: '/en', fr: '/fr' },
    },
    openGraph: {
      title: 'ConsoleTimeline',
      description: isEn
        ? 'The complete history of game consoles, brand by brand.'
        : "L'historique complet des consoles de jeu, marque par marque.",
      images: ['/og-image.png'],
    },
  };
}

import { getAllConsoles, getBrands } from '@/lib/queries';

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [messages, models, brands] = await Promise.all([
    (await import(`../../messages/${locale}.json`)).default,
    getAllConsoles().catch(() => []),
    getBrands().catch(() => []),
  ]);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <div className="max-w-[1080px] mx-auto px-5 pb-20">
        <Header models={models} brands={brands} />
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
