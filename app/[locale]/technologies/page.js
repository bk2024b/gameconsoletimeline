import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { getAllConsoles } from '@/lib/queries';
import { getResolutionList, getMediaFormatList, getOnlineServiceList } from '@/lib/tech';
import { buildBreadcrumbJsonLd, canonicalFor, JsonLd } from '@/lib/seo';
import { Footer } from '@/components/UI';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'tech' });
  return {
    title: `${t('hubTitle')} — Ray tracing, résolutions, formats média | ConsoleTimeline`,
    description: t('hubIntro'),
    ...canonicalFor(`/${locale}/technologies`),
  };
}

function Card({ href, title, count, t }) {
  return (
    <Link
      href={href}
      className="bg-panel border border-line rounded-2xl p-5 hover:border-accent hover:-translate-y-0.5 transition-all"
    >
      <h3 className="m-0 mb-1 text-[15px]">{title}</h3>
      <p className="m-0 text-dim text-xs">{t('modelsCount', { count })}</p>
    </Link>
  );
}

export default async function TechnologiesPage({ params }) {
  const { locale } = params;
  const models = await getAllConsoles();
  const [t, ti] = await Promise.all([
    getTranslations({ locale, namespace: 'tech' }),
    getTranslations({ locale, namespace: 'techIndex' }),
  ]);

  const rtCount = models.filter((m) => m.ray_tracing).length;
  const bcCount = models.filter((m) => m.backward_compat).length;
  const resolutions = getResolutionList(models);
  const formats = getMediaFormatList(models);
  const services = getOnlineServiceList(models);
  const homeLabel = locale === 'en' ? 'Home' : 'Accueil';

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: homeLabel, url: '/' },
          { name: t('hubTitle'), url: '/technologies' },
        ], locale)}
      />

      <div className="font-mono text-xs text-accent uppercase tracking-[0.14em] mb-3.5">{t('hubTitle')}</div>
      <h1 className="font-display font-bold text-[32px] mb-2">{t('hubTitle')}</h1>
      <p className="text-dim text-[13.5px] mb-10">{ti('browseIntro', { count: models.length })}</p>

      <h2 className="text-xs uppercase tracking-[0.1em] text-dim mb-4">{ti('featuresTitle')}</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5 mb-10">
        <Card href="/technologies/ray-tracing" title="Ray Tracing" count={rtCount} t={t} />
        <Card href="/annees" title={ti('backwardCompatCard')} count={bcCount} t={t} />
      </div>

      <h2 className="text-xs uppercase tracking-[0.1em] text-dim mb-4">{ti('resolutionsTitle')}</h2>
      <div className="flex gap-2 flex-wrap mb-10">
        {resolutions.map((r) => (
          <span
            key={r.resolution}
            className="px-3.5 py-1.5 rounded-full border border-line text-dim text-xs"
          >
            {r.resolution} · {r.count}
          </span>
        ))}
      </div>

      <h2 className="text-xs uppercase tracking-[0.1em] text-dim mb-4">{ti('mediaFormatsTitle')}</h2>
      <div className="flex gap-2 flex-wrap mb-10">
        {formats.map((f) => (
          <Link
            key={f.slug}
            href={`/technologies/formats-media/${f.slug}`}
            className="px-3.5 py-1.5 rounded-full border border-line text-dim text-xs hover:border-accent hover:text-accent transition-colors"
          >
            {f.name} · {f.count}
          </Link>
        ))}
      </div>

      <h2 className="text-xs uppercase tracking-[0.1em] text-dim mb-4">{ti('onlineServicesTitle')}</h2>
      <div className="flex gap-2 flex-wrap mb-12">
        {services.map((s) => (
          <Link
            key={s.slug}
            href={`/technologies/services-en-ligne/${s.slug}`}
            className="px-3.5 py-1.5 rounded-full border border-line text-dim text-xs hover:border-accent hover:text-accent transition-colors"
          >
            {s.name} · {s.count}
          </Link>
        ))}
      </div>

      <Footer locale={locale} />
    </>
  );
}
