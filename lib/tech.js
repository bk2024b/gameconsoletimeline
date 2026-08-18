import { slugify } from './slug';

// Liste des formats de média distincts présents en base, avec nombre de modèles et slug.
export function getMediaFormatList(models) {
  const counts = new Map();
  for (const m of models) {
    if (!m.media_format || m.media_format === '—') continue;
    const slug = slugify(m.media_format);
    if (!counts.has(slug)) counts.set(slug, { name: m.media_format, slug, count: 0 });
    counts.get(slug).count += 1;
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

export function modelHasMediaFormat(model, formatName) {
  return slugify(model.media_format || '') === slugify(formatName);
}

// Liste des résolutions max distinctes présentes en base, avec nombre de modèles.
export function getResolutionList(models) {
  const counts = new Map();
  for (const m of models) {
    if (!m.max_resolution || m.max_resolution === '—') continue;
    if (!counts.has(m.max_resolution)) counts.set(m.max_resolution, { resolution: m.max_resolution, count: 0 });
    counts.get(m.max_resolution).count += 1;
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

// Liste des services en ligne distincts présents en base, avec nombre de modèles et slug.
export function getOnlineServiceList(models) {
  const counts = new Map();
  for (const m of models) {
    if (!m.online_service || m.online_service === '—') continue;
    const slug = slugify(m.online_service);
    if (!counts.has(slug)) counts.set(slug, { name: m.online_service, slug, count: 0 });
    counts.get(slug).count += 1;
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}
