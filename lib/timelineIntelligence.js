import { getPredecessor } from './evolution';

/**
 * Normalise un score entre 0 et 100
 */
function clamp(val, min = 0, max = 100) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Analyse et classe toutes les consoles selon le budget et les critères de l'utilisateur.
 *
 * @param {Array} models - Liste des consoles en base
 * @param {Array} brands - Liste des marques
 * @param {Object} preferences - { maxBudget, priority, brandId, locale }
 * @returns {Object} { winner, alternatives, totalUnderBudget, stats }
 */
export function analyzeConsolesForBudget(models, brands, {
  maxBudget = 400,
  priority = 'balanced', // 'balanced' | 'performance' | 'value' | 'portable' | 'library'
  brandId = 'all',
  locale = 'fr',
} = {}) {
  if (!models || models.length === 0) {
    return { winner: null, alternatives: [], totalUnderBudget: 0 };
  }

  const brandMap = Object.fromEntries(brands.map((b) => [b.id, b]));

  // 1. Filtrer selon le budget et la marque si spécifiée
  const eligibleModels = models.filter((m) => {
    const price = m.price ?? 300;
    const budgetLimit = maxBudget >= 700 ? Infinity : maxBudget;
    if (price > budgetLimit) return false;

    if (brandId && brandId !== 'all' && m.brand_id !== brandId) {
      return false;
    }

    return true;
  });

  // Si aucun modèle n'est trouvé sous ce budget strict, on prend les modèles les plus abordables
  const candidates = eligibleModels.length > 0
    ? eligibleModels
    : [...models].sort((a, b) => (a.price ?? 999) - (b.price ?? 999)).slice(0, 5);

  // Résolution -> score de puissance graphique perçue
  const resolutionPower = { '480p': 20, '480i': 15, '240p': 5, '960x544': 25, '480x272': 15,
    '1080p': 55, '1440p': 70, '4K': 90, '4K (docké)': 85, '8K': 100 };

  // 2. Calcul du score pour chaque candidat
  const scored = candidates.map((m) => {
    const price = m.price ?? 300;
    const year = Number(m.release_date ? m.release_date.slice(0, 4) : 2015);
    const recencyBonus = Math.max(0, (year - 2005) * 2.5);

    // Score de base (0 à 100)
    let score = 50;

    // Performance graphique perçue (résolution max + ray tracing + stockage)
    const resScore = resolutionPower[m.max_resolution] ?? 40;
    const rtScore = m.ray_tracing ? 100 : 0;
    const storageScore = clamp(((m.storage_gb || 1) / 20) * 100);
    const performanceScore = clamp(resScore * 0.55 + rtScore * 0.25 + storageScore * 0.20);

    // Portabilité (plus la console est légère, plus elle est nomade — hybrides/portables favorisés)
    const weight = m.weight_g || 2500;
    const portableScore = clamp(100 - (weight / 50));

    // Bibliothèque / longévité (rétrocompatibilité + richesse de l'écosystème en ligne)
    const libraryScore = clamp((m.backward_compat ? 55 : 0) + (m.online_service && m.online_service !== '—' ? 45 : 0));

    // Ratio Qualité/Prix
    const budgetHeadroom = maxBudget >= 700 ? 700 : maxBudget;
    const valueScore = clamp(((budgetHeadroom - price) / budgetHeadroom) * 50 + performanceScore * 0.3 + (m.marquant ? 20 : 0));

    // Pondération selon la priorité choisie
    switch (priority) {
      case 'performance':
        score = (performanceScore * 0.55) + (recencyBonus * 0.20) + (valueScore * 0.15) + (libraryScore * 0.10);
        break;
      case 'value':
        score = (valueScore * 0.50) + (performanceScore * 0.25) + (libraryScore * 0.15) + (portableScore * 0.10);
        break;
      case 'portable':
        score = (portableScore * 0.50) + (performanceScore * 0.20) + (valueScore * 0.20) + (recencyBonus * 0.10);
        break;
      case 'library':
        score = (libraryScore * 0.45) + (performanceScore * 0.20) + (valueScore * 0.20) + (recencyBonus * 0.15);
        break;
      case 'balanced':
      default:
        score = (performanceScore * 0.30) + (valueScore * 0.25) + (libraryScore * 0.20) + (portableScore * 0.10) + (recencyBonus * 0.15);
        break;
    }

    // Console iconique / tournant de l'histoire de la marque (bonus reconnaissance)
    if (m.marquant) {
      score += 5;
    }

    return {
      model: m,
      brand: brandMap[m.brand_id] || { id: m.brand_id, name: m.brand_id, color: '#0B6EF4' },
      score: Math.round(score),
      metrics: {
        performanceScore: Math.round(performanceScore),
        portableScore: Math.round(portableScore),
        libraryScore: Math.round(libraryScore),
        valueScore: Math.round(valueScore),
        year,
      },
    };
  });

  // Trier par score décroissant
  scored.sort((a, b) => b.score - a.score);

  const winnerData = scored[0];
  if (!winnerData) {
    return { winner: null, alternatives: [], totalUnderBudget: 0 };
  }

  // 3. Déterminer l'évolution et le rival du vainqueur
  const winnerGammeModels = models.filter(
    (m) => m.brand_id === winnerData.model.brand_id && m.gamme === winnerData.model.gamme
  );
  const predecessor = getPredecessor(winnerGammeModels, winnerData.model.id);

  // Rival direct (autre marque, même tranche de prix ±80, même époque)
  const rivalCandidate = models
    .filter((m) => m.brand_id !== winnerData.model.brand_id && Math.abs((m.price || 300) - (winnerData.model.price || 300)) <= 80)
    .sort((a, b) => b.release_date.localeCompare(a.release_date))[0] || null;

  const rival = rivalCandidate ? {
    model: rivalCandidate,
    brand: brandMap[rivalCandidate.brand_id] || { id: rivalCandidate.brand_id, name: rivalCandidate.brand_id, color: '#0B6EF4' },
  } : null;

  // 4. Générer l'argumentaire d'intelligence historique ("Pourquoi ce choix ?")
  const whyPoints = generateWhyAnalysis(winnerData, predecessor, rival, { maxBudget, priority, locale });

  // 5. Sélectionner les 3 alternatives clés
  const otherCandidates = scored.filter((s) => s.model.id !== winnerData.model.id);

  // Alternative 1 : Le meilleur rapport qualité/prix (plus abordable)
  const cheaperUnderBudget = otherCandidates
    .filter((s) => (s.model.price || 0) < (winnerData.model.price || 999))
    .sort((a, b) => b.metrics.valueScore - a.metrics.valueScore)[0];

  // Alternative 2 : Le monstre de puissance
  const performanceChampion = otherCandidates
    .filter((s) => s.model.id !== cheaperUnderBudget?.model.id)
    .sort((a, b) => b.metrics.performanceScore - a.metrics.performanceScore)[0];

  // Alternative 3 : Le plus récent / autre écosystème
  const techChampion = otherCandidates
    .filter((s) => s.model.id !== cheaperUnderBudget?.model.id && s.model.id !== performanceChampion?.model.id)
    .sort((a, b) => b.metrics.year - a.metrics.year || b.score - a.score)[0];

  const alternatives = [
    cheaperUnderBudget && {
      ...cheaperUnderBudget,
      tag: locale === 'en' ? 'Best Value / Budget Choice' : 'Meilleur Rapport Qualité / Prix',
      tagColor: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
      reason: locale === 'en'
        ? `Saves money at $${cheaperUnderBudget.model.price || '—'} while preserving strong core specs.`
        : `Moins chère à ${cheaperUnderBudget.model.price || '—'} $ tout en conservant d'excellentes prestations.`,
    },
    performanceChampion && {
      ...performanceChampion,
      tag: locale === 'en' ? 'Raw Power Champion' : 'Championne de la Puissance',
      tagColor: 'text-amber bg-amber/10 border-amber/30',
      reason: locale === 'en'
        ? `Tops out at ${performanceChampion.model.max_resolution} with ${performanceChampion.model.storage_gb || '—'}GB of storage.`
        : `Culmine en ${performanceChampion.model.max_resolution} avec ${performanceChampion.model.storage_gb || '—'} Go de stockage.`,
    },
    techChampion && {
      ...techChampion,
      tag: locale === 'en' ? 'Modern / Tech Alternative' : 'Alternative Récente & High-Tech',
      tagColor: 'text-accent bg-accent/10 border-accent/30',
      reason: locale === 'en'
        ? `Released in ${techChampion.metrics.year} with a modern ${techChampion.model.gpu || '—'} GPU.`
        : `Sortie en ${techChampion.metrics.year} avec un GPU récent (${techChampion.model.gpu || '—'}).`,
    },
  ].filter(Boolean);

  return {
    winner: {
      ...winnerData,
      predecessor,
      rival,
      whyPoints,
    },
    alternatives,
    totalUnderBudget: eligibleModels.length,
  };
}

/**
 * Génère des explications intelligentes et contextualisées
 */
function generateWhyAnalysis(winnerData, predecessor, rival, { maxBudget, priority, locale }) {
  const m = winnerData.model;
  const isEn = locale === 'en';
  const points = [];

  // Point 1 : Justification budgétaire
  if (m.price) {
    if (m.price <= maxBudget * 0.85 && maxBudget < 700) {
      points.push(
        isEn
          ? `Exceptional budget fit: at $${m.price}, it sits comfortably below your $${maxBudget} ceiling.`
          : `Placement tarifaire idéal : à ${m.price} $, elle reste sous votre plafond de ${maxBudget} $ sans compromis.`
      );
    } else {
      points.push(
        isEn
          ? `Optimal price-to-performance ratio in the $${m.price} price tier.`
          : `Le meilleur ratio prestations/prix dans sa tranche tarifaire (${m.price} $).`
      );
    }
  }

  // Point 2 : Force technique majeure (ray tracing, résolution, stockage)
  if (m.ray_tracing) {
    points.push(
      isEn
        ? `Real-time ray tracing support, delivering more realistic lighting and reflections in supported games.`
        : `Prise en charge du ray tracing en temps réel, pour des jeux compatibles bien plus réalistes.`
    );
  }

  if (m.max_resolution) {
    points.push(
      isEn
        ? `Renders up to ${m.max_resolution}, among the sharpest visuals of its generation.`
        : `Affiche jusqu'en ${m.max_resolution}, parmi les rendus les plus nets de sa génération.`
    );
  }

  if (m.backward_compat) {
    points.push(
      isEn
        ? `Backward compatible, so your existing library keeps working on day one.`
        : `Rétrocompatible : votre ludothèque existante fonctionne dès le premier jour.`
    );
  }

  // Point 3 : Contexte historique vs prédécesseur
  if (predecessor) {
    const storageGain = (m.storage_gb || 0) - (predecessor.storage_gb || 0);
    if (storageGain > 0) {
      points.push(
        isEn
          ? `Generational upgrade: roughly ${Math.round(storageGain)}GB more storage than its predecessor (${predecessor.name}).`
          : `Évolution générationnelle : environ ${Math.round(storageGain)} Go de stockage en plus que son prédécesseur (${predecessor.name}).`
      );
    } else if (m.ray_tracing && !predecessor.ray_tracing) {
      points.push(
        isEn
          ? `Key lineage milestone: introduces ray tracing to the ${m.gamme} lineup, absent on ${predecessor.name}.`
          : `Étape charnière : introduit le ray tracing dans la gamme ${m.gamme}, absent sur ${predecessor.name}.`
      );
    } else {
      points.push(
        isEn
          ? `Direct evolution of ${predecessor.name} with a refreshed chip and refined design.`
          : `Évolution directe de ${predecessor.name} avec une puce modernisée et un design affiné.`
      );
    }
  }

  // Point 4 : Écosystème en ligne
  if (m.online_service && m.online_service !== '—') {
    points.push(
      isEn
        ? `Backed by ${m.online_service} for online play, cloud saves and a mature digital storefront.`
        : `Adossée à ${m.online_service} pour le jeu en ligne, les sauvegardes cloud et une boutique numérique mature.`
    );
  }

  return points.slice(0, 4);
}
