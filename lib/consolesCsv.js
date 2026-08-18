import { slugify } from './slug';
import { computeQualityScore } from './qualityScore';

// Colonnes du gabarit CSV (public/templates/consoles-modele.csv)
export const CSV_COLUMNS = [
  'id',
  'brand_id',
  'gamme',
  'name',
  'tagline',
  'tagline_en',
  'release_date',
  'price',
  'marquant',
  'generation',
  'cpu',
  'gpu',
  'storage_gb',
  'max_resolution',
  'ray_tracing',
  'backward_compat',
  'media_format',
  'online_service',
  'units_sold_million',
  'weight_g',
];

// Colonnes optionnelles du standard DATA V1 — absentes du CSV = laissées vides ;
// l'import historique (gabarit consoles-modele.csv) continue de fonctionner sans elles.
export const CSV_COLUMNS_DATA_V1 = [
  'announcement_date',
  'status',
  'dimensions',
  'chip',
  'wifi',
  'source_primary',
  'source_secondary',
  'source_checked_at',
  'data_confidence',
  'notes',
];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseBool(v) {
  const s = (v ?? '').toString().trim().toLowerCase();
  return ['true', '1', 'oui', 'vrai', 'yes', 'x'].includes(s);
}

// null = vide (autorisé si le champ est optionnel), undefined = présent mais invalide
function parseNum(v) {
  const s = (v ?? '').toString().trim();
  if (s === '') return null;
  const n = Number(s.replace(',', '.'));
  return Number.isNaN(n) ? undefined : n;
}

/**
 * Valide et normalise une ligne brute de CSV (objet clé/valeur issu de papaparse header:true).
 * Ne touche jamais à la base — pur, réutilisable côté client (aperçu) et serveur (garde-fou final).
 */
export function validateCsvRow(raw, { brands, existingIds }) {
  const errors = [];
  const get = (key) => (raw[key] ?? '').toString().trim();

  const brand_id = get('brand_id');
  const name = get('name');
  const gamme = get('gamme');
  const tagline = get('tagline');
  const release_date = get('release_date');
  const cpu = get('cpu') || '—';
  const gpu = get('gpu') || '—';
  const max_resolution = get('max_resolution') || '—';
  const media_format = get('media_format') || '—';
  const online_service = get('online_service') || '—';

  if (!brand_id) errors.push('brand_id manquant');
  else if (!brands.some((b) => b.id === brand_id)) {
    const known = brands.map((b) => JSON.stringify(b.id)).join(', ') || '(aucune)';
    errors.push(`marque ${JSON.stringify(brand_id)} inconnue — connues par ce composant : ${known}`);
  }

  if (!name) errors.push('name manquant');
  if (!gamme) errors.push('gamme manquante');
  if (!tagline) errors.push('tagline manquante');

  if (!release_date) errors.push('release_date manquante');
  else if (!DATE_RE.test(release_date)) errors.push('release_date doit être au format AAAA-MM-JJ');

  const price = parseNum(raw.price);
  if (price === undefined) errors.push('price invalide (nombre attendu)');

  const storage_gb = parseNum(raw.storage_gb);
  if (storage_gb === undefined) errors.push('storage_gb invalide (nombre attendu)');

  const weight_g = parseNum(raw.weight_g);
  if (weight_g === undefined) errors.push('weight_g invalide (nombre attendu)');
  else if (weight_g === null) errors.push('weight_g manquant');

  const units_sold_million = parseNum(raw.units_sold_million);
  if (units_sold_million === undefined) errors.push('units_sold_million invalide (nombre attendu)');

  const generation = parseNum(raw.generation);
  if (generation === undefined) errors.push('generation invalide (nombre attendu)');

  const idRaw = get('id');
  const id = slugify(idRaw || `${brand_id}-${name}`);
  if (!id) errors.push("id impossible à générer (brand_id et name manquants)");

  const isDuplicate = Boolean(id) && existingIds.includes(id);

  const announcement_date = get('announcement_date');
  if (announcement_date && !DATE_RE.test(announcement_date)) {
    errors.push('announcement_date doit être au format AAAA-MM-JJ');
  }
  const source_checked_at = get('source_checked_at');
  if (source_checked_at && !DATE_RE.test(source_checked_at)) {
    errors.push('source_checked_at doit être au format AAAA-MM-JJ');
  }

  const data = {
    brand_id,
    gamme,
    name,
    tagline,
    tagline_en: get('tagline_en') || null,
    release_date,
    price: price ?? null,
    marquant: parseBool(raw.marquant),
    generation: generation ?? null,
    cpu,
    gpu,
    storage_gb: storage_gb ?? null,
    max_resolution,
    ray_tracing: parseBool(raw.ray_tracing),
    backward_compat: parseBool(raw.backward_compat),
    media_format,
    online_service,
    units_sold_million: units_sold_million ?? null,
    weight_g: weight_g ?? null,
    buy_url: get('buy_url') || null,

    // DATA V1
    announcement_date: announcement_date || null,
    status: get('status') || 'released',
    dimensions: get('dimensions') || null,
    chip: get('chip') || '—',
    wifi: get('wifi') || '—',
    image_url: get('image_url') || null,
    source_primary: get('source_primary') || null,
    source_secondary: get('source_secondary') || null,
    source_checked_at: source_checked_at || null,
    data_confidence: get('data_confidence') || null,
    notes: get('notes') || null,
  };

  const { quality_score, qa_status } = computeQualityScore(data);
  data.quality_score = quality_score;
  data.qa_status = qa_status;

  return { id, name, isDuplicate, errors, data };
}

/**
 * Valide une ligne de CSV de liens d'achat (format compact: id, buy_url).
 */
export function validateBuyLinkRow(raw, { existingIds = [] } = {}) {
  const errors = [];
  const get = (key) => (raw[key] ?? '').toString().trim();
  const id = get('id');
  const buy_url = get('buy_url') || get('url') || get('link') || get('affiliate_url');

  if (!id) errors.push('ID console manquant');
  else if (existingIds.length > 0 && !existingIds.includes(id)) {
    errors.push(`Console "${id}" introuvable en base`);
  }

  if (!buy_url) errors.push('Lien d\'achat (buy_url) manquant');

  return {
    id,
    buy_url,
    errors,
    isValid: errors.length === 0,
  };
}
