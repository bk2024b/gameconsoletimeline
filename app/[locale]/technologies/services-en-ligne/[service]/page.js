import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getAllConsoles, getBrands } from '@/lib/queries';
import { getOnlineServiceList } from '@/lib/tech';
import { slugify } from '@/lib/slug';
import TechHubPage from '@/components/TechHubPage';
import { canonicalFor } from '@/lib/seo';

export const dynamic = 'force-dynamic';

async function loadService(slug) {
  const allModels = await getAllConsoles();
  const services = getOnlineServiceList(allModels);
  const entry = services.find((s) => s.slug === slug);
  if (!entry) return { name: null, models: [] };

  const models = allModels.filter((m) => slugify(m.online_service || '') === entry.slug);
  return { name: entry.name, models };
}

export async function generateMetadata({ params }) {
  const { locale, service } = params;
  const { name, models } = await loadService(service);
  if (!name) return { title: 'Not found — ConsoleTimeline' };

  const t = await getTranslations({ locale, namespace: 'tech' });
  const brandCount = new Set(models.map((m) => m.brand_id)).size;

  return {
    title: `${t('onlineServiceTitle', { name })} — ${models.length} ${locale === 'en' ? 'models' : 'modèles'} | ConsoleTimeline`,
    description: t('onlineServiceIntro', { name, count: models.length, brandCount }),
    ...canonicalFor(`/${locale}/technologies/services-en-ligne/${service}`),
  };
}

export default async function OnlineServicePage({ params }) {
  const { locale, service } = params;
  const { name, models } = await loadService(service);
  if (!name || models.length === 0) notFound();

  const [brands, t] = await Promise.all([getBrands(), getTranslations({ locale, namespace: 'tech' })]);
  const brandCount = new Set(models.map((m) => m.brand_id)).size;
  const homeLabel = locale === 'en' ? 'Home' : 'Accueil';

  return (
    <TechHubPage
      eyebrow={locale === 'en' ? 'Technology' : 'Technologie'}
      title={t('onlineServiceTitle', { name })}
      intro={t('onlineServiceIntro', { name, count: models.length, brandCount })}
      models={models}
      brands={brands}
      locale={locale}
      breadcrumbItems={[
        { name: homeLabel, url: '/' },
        { name: t('hubTitle'), url: '/technologies' },
        { name, url: `/technologies/services-en-ligne/${service}` },
      ]}
    />
  );
}
