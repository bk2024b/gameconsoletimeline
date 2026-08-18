import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getAllConsoles, getBrands } from '@/lib/queries';
import { getMediaFormatList, modelHasMediaFormat } from '@/lib/tech';
import TechHubPage from '@/components/TechHubPage';
import { canonicalFor } from '@/lib/seo';

export const dynamic = 'force-dynamic';

async function loadFormat(slug) {
  const allModels = await getAllConsoles();
  const formats = getMediaFormatList(allModels);
  const entry = formats.find((f) => f.slug === slug);
  if (!entry) return { name: null, models: [] };

  const models = allModels.filter((m) => modelHasMediaFormat(m, entry.name));
  return { name: entry.name, models };
}

export async function generateMetadata({ params }) {
  const { locale, format } = params;
  const { name, models } = await loadFormat(format);
  if (!name) return { title: 'Not found — ConsoleTimeline' };

  const t = await getTranslations({ locale, namespace: 'tech' });
  const brandCount = new Set(models.map((m) => m.brand_id)).size;

  return {
    title: `${t('mediaFormatTitle', { name })} — ${models.length} ${locale === 'en' ? 'models' : 'modèles'} | ConsoleTimeline`,
    description: t('mediaFormatIntro', { name, count: models.length, brandCount }),
    ...canonicalFor(`/${locale}/technologies/formats-media/${format}`),
  };
}

export default async function MediaFormatPage({ params }) {
  const { locale, format } = params;
  const { name, models } = await loadFormat(format);
  if (!name || models.length === 0) notFound();

  const [brands, t] = await Promise.all([getBrands(), getTranslations({ locale, namespace: 'tech' })]);
  const brandCount = new Set(models.map((m) => m.brand_id)).size;
  const homeLabel = locale === 'en' ? 'Home' : 'Accueil';

  return (
    <TechHubPage
      eyebrow={locale === 'en' ? 'Technology' : 'Technologie'}
      title={t('mediaFormatTitle', { name })}
      intro={t('mediaFormatIntro', { name, count: models.length, brandCount })}
      models={models}
      brands={brands}
      locale={locale}
      breadcrumbItems={[
        { name: homeLabel, url: '/' },
        { name: t('hubTitle'), url: '/technologies' },
        { name, url: `/technologies/formats-media/${format}` },
      ]}
    />
  );
}
