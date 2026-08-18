import { getTranslations } from 'next-intl/server';
import { getAllConsoles, getBrands } from '@/lib/queries';
import TechHubPage from '@/components/TechHubPage';
import { canonicalFor } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { locale } = params;
  const models = await getAllConsoles();
  const count = models.filter((m) => m.ray_tracing).length;
  const t = await getTranslations({ locale, namespace: 'tech' });
  return {
    ...canonicalFor(`/${locale}/technologies/ray-tracing`),
    title: `${t('rtTitle')} — ${count} ${locale === 'en' ? 'models' : 'modèles'} | ConsoleTimeline`,
    description: t('rtIntro', { count, brandCount: new Set(models.filter((m) => m.ray_tracing).map((m) => m.brand_id)).size }),
  };
}

export default async function RayTracingPage({ params }) {
  const { locale } = params;
  const [allModels, brands, t] = await Promise.all([
    getAllConsoles(),
    getBrands(),
    getTranslations({ locale, namespace: 'tech' }),
  ]);
  const models = allModels.filter((m) => m.ray_tracing);
  const brandCount = new Set(models.map((m) => m.brand_id)).size;
  const homeLabel = locale === 'en' ? 'Home' : 'Accueil';

  return (
    <TechHubPage
      eyebrow={locale === 'en' ? 'Technology' : 'Technologie'}
      title={t('rtTitle')}
      intro={t('rtIntro', { count: models.length, brandCount })}
      models={models}
      brands={brands}
      locale={locale}
      breadcrumbItems={[
        { name: homeLabel, url: '/' },
        { name: t('hubTitle'), url: '/technologies' },
        { name: 'Ray Tracing', url: '/technologies/ray-tracing' },
      ]}
    />
  );
}
