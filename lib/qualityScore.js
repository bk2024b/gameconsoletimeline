// Calcul du Quality Score (0-100) selon le standard DATA V1 ConsoleTimeline.
// Pondération :
//   Identité 10 · Chronologie 15 · Prix 10 · Specs techniques 15 · Fonctionnalités 10
//   Connectivité 10 · Physique 10 · Image 10 · Sources 10  (= 100 pts)
//
// Appelé côté serveur avant chaque insert/update (formulaire admin ET import CSV)
// pour que quality_score / qa_status restent toujours cohérents avec les données
// réellement enregistrées, sans dépendre d'un recalcul manuel.

const THRESHOLDS = [
  { min: 90, status: 'VERIFIED' },
  { min: 75, status: 'GOOD' },
  { min: 50, status: 'INCOMPLETE' },
  { min: 0, status: 'NEEDS_RESEARCH' },
];

function has(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === 'string') return v.trim() !== '' && v.trim() !== '—';
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

/**
 * data : l'objet console tel qu'il sera inséré/mis à jour en base (mêmes clés que la table).
 * Retourne { quality_score, qa_status }.
 */
export function computeQualityScore(data) {
  let score = 0;

  // Identité — 10 pts : marque, gamme, nom cohérents
  if (has(data.brand_id) && has(data.gamme) && has(data.name)) score += 10;

  // Chronologie — 15 pts : date de sortie vérifiée (announcement_date en bonus partiel)
  if (has(data.release_date)) score += has(data.announcement_date) ? 15 : 12;

  // Prix — 10 pts : prix renseigné, ou absence explicitement justifiée (status announced/discontinued)
  if (has(data.price)) score += 10;
  else if (data.status === 'announced') score += 6;

  // Specs techniques — 15 pts : CPU + GPU + stockage + résolution max documentés
  {
    let specPts = 0;
    if (has(data.cpu)) specPts += 4;
    if (has(data.gpu)) specPts += 4;
    if (has(data.storage_gb)) specPts += 4;
    if (has(data.max_resolution)) specPts += 3;
    score += specPts;
  }

  // Fonctionnalités — 10 pts : ray tracing, rétrocompatibilité, format média documentés
  {
    let featPts = 0;
    if (data.ray_tracing === true || data.ray_tracing === false) featPts += 4;
    if (data.backward_compat === true || data.backward_compat === false) featPts += 3;
    if (has(data.media_format)) featPts += 3;
    score += featPts;
  }

  // Connectivité — 10 pts : service en ligne + wifi renseignés
  {
    let connPts = 0;
    if (has(data.online_service)) connPts += 5;
    if (has(data.wifi)) connPts += 5;
    score += connPts;
  }

  // Physique — 10 pts : poids + dimensions
  if (has(data.weight_g) && has(data.dimensions)) score += 10;
  else if (has(data.weight_g)) score += 6;

  // Image — 10 pts : image principale réelle
  if (has(data.image_url)) score += 10;

  // Sources — 10 pts : source primaire + date de vérification
  if (has(data.source_primary) && has(data.source_checked_at)) score += 10;
  else if (has(data.source_primary)) score += 5;

  score = Math.max(0, Math.min(100, Math.round(score)));
  const qa_status = THRESHOLDS.find((t) => score >= t.min).status;

  return { quality_score: score, qa_status };
}
