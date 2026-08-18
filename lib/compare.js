import { pct } from './format';

// Le rival le plus pertinent : prix le plus proche, autre marque, écart de sortie < 2 ans.
export function findRival(model, allModels) {
  const releaseYear = new Date(model.release_date).getFullYear();
  const candidates = allModels.filter((x) => {
    if (x.id === model.id || x.brand_id === model.brand_id) return false;
    if (!x.price || !model.price) return false;
    const yearDiff = Math.abs(new Date(x.release_date).getFullYear() - releaseYear);
    return yearDiff <= 2;
  });
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => Math.abs(a.price - model.price) - Math.abs(b.price - model.price));
  return candidates[0];
}

// Jusqu'à 3 suggestions de comparaison pour un modèle : prédécesseur, successeur, rival concurrent.
// `t` est le traducteur next-intl du namespace "comparisonSuggestions" (getTranslations côté serveur).
export function getComparisonSuggestions(model, { prev, next, allModels, t }) {
  const suggestions = [];
  if (prev) suggestions.push({ model: prev, reason: t('reasonPrev') });
  if (next) suggestions.push({ model: next, reason: t('reasonNext') });
  const rival = findRival(model, allModels);
  if (rival) suggestions.push({ model: rival, reason: t('reasonRival') });
  return suggestions;
}

// Liste de bullets "+ / -" décrivant les différences clés entre `model` (référence) et `other`.
// `t` est le traducteur next-intl du namespace "diff".
export function buildDiffBullets(model, other, t) {
  const bullets = [];

  if (model.ray_tracing && !other.ray_tracing) bullets.push({ sign: '+', text: t('gainsRayTracing') });
  if (!model.ray_tracing && other.ray_tracing) bullets.push({ sign: '-', text: t('losesRayTracing') });

  const storageDiff = pct(Number(model.storage_gb), Number(other.storage_gb));
  if (storageDiff !== null && Math.abs(storageDiff) >= 10) {
    bullets.push({
      sign: storageDiff > 0 ? '+' : '-',
      text: t('storagePct', { sign: storageDiff > 0 ? '+' : '', value: storageDiff }),
    });
  }

  if (model.max_resolution !== other.max_resolution) {
    bullets.push({
      sign: '·',
      text: t('resolutionVs', { a: model.max_resolution, b: other.max_resolution }),
    });
  }

  const weightDiff = pct(Number(model.weight_g), Number(other.weight_g));
  if (weightDiff !== null && Math.abs(weightDiff) >= 5) {
    bullets.push({
      sign: weightDiff < 0 ? '+' : '-',
      text:
        weightDiff < 0
          ? t('lighterPct', { value: Math.abs(weightDiff) })
          : t('heavierPct', { value: weightDiff }),
    });
  }

  if (model.media_format !== other.media_format) {
    bullets.push({ sign: '·', text: t('mediaFormatVs', { a: model.media_format, b: other.media_format }) });
  }

  if (model.online_service !== other.online_service) {
    bullets.push({
      sign: '·',
      text: t('onlineServiceVs', { a: model.online_service, b: other.online_service }),
    });
  }

  if (model.backward_compat && !other.backward_compat) bullets.push({ sign: '+', text: t('gainsBackwardCompat') });
  if (!model.backward_compat && other.backward_compat) bullets.push({ sign: '-', text: t('losesBackwardCompat') });

  if (model.units_sold_million && other.units_sold_million && model.units_sold_million !== other.units_sold_million) {
    bullets.push({
      sign: '·',
      text: t('unitsSoldVs', { a: model.units_sold_million, b: other.units_sold_million }),
    });
  }

  if (model.price && other.price && model.price !== other.price) {
    const priceDiff = model.price - other.price;
    bullets.push({
      sign: priceDiff < 0 ? '+' : '-',
      text:
        priceDiff < 0
          ? t('cheaperBy', { value: Math.abs(priceDiff) })
          : t('pricierBy', { value: priceDiff }),
    });
  }

  return bullets;
}

// Pour la page /comparaisons : les paires "devancier -> successeur" au sein d'une même gamme.
export function getGenerationalPairs(allModels) {
  const byLine = new Map();
  for (const m of allModels) {
    const key = `${m.brand_id}::${m.gamme}`;
    if (!byLine.has(key)) byLine.set(key, []);
    byLine.get(key).push(m);
  }
  const pairs = [];
  for (const models of byLine.values()) {
    if (models.length < 2) continue;
    const sorted = [...models].sort((a, b) => new Date(a.release_date) - new Date(b.release_date));
    for (let i = 1; i < sorted.length; i++) {
      pairs.push({ a: sorted[i], b: sorted[i - 1] });
    }
  }
  return pairs;
}

// Paires cross-marques par tranche de prix proche, dédupliquées.
export function getRivalPairs(allModels, limit = 12) {
  const seen = new Set();
  const pairs = [];
  const sorted = [...allModels].filter((m) => m.price).sort((a, b) => a.price - b.price);

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (a.brand_id === b.brand_id) continue;
    const key = [a.id, b.id].sort().join('::');
    if (seen.has(key)) continue;
    if (Math.abs(a.price - b.price) > 60) continue;
    seen.add(key);
    pairs.push({ a, b });
    if (pairs.length >= limit) break;
  }
  return pairs;
}
