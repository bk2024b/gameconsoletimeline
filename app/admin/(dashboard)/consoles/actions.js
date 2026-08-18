'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { slugify } from '@/lib/slug';
import { uploadImage } from '@/lib/storage';
import { validateCsvRow } from '@/lib/consolesCsv';
import { computeQualityScore } from '@/lib/qualityScore';

function parseConsoleForm(formData) {
  const num = (key) => {
    const v = formData.get(key);
    return v === null || v === '' ? null : Number(v);
  };
  const str = (key) => formData.get(key)?.toString().trim() || null;

  return {
    brand_id: formData.get('brand_id')?.toString() || '',
    gamme: formData.get('gamme')?.toString().trim() || '',
    name: formData.get('name')?.toString().trim() || '',
    tagline: formData.get('tagline')?.toString().trim() || '',
    tagline_en: formData.get('tagline_en')?.toString().trim() || null,
    release_date: formData.get('release_date')?.toString() || '',
    price: num('price'),
    marquant: formData.get('marquant') === 'on',
    generation: num('generation'),
    cpu: formData.get('cpu')?.toString().trim() || '—',
    gpu: formData.get('gpu')?.toString().trim() || '—',
    storage_gb: num('storage_gb'),
    max_resolution: formData.get('max_resolution')?.toString().trim() || '—',
    ray_tracing: formData.get('ray_tracing') === 'on',
    backward_compat: formData.get('backward_compat') === 'on',
    media_format: formData.get('media_format')?.toString().trim() || '—',
    online_service: formData.get('online_service')?.toString().trim() || '—',
    units_sold_million: num('units_sold_million'),
    weight_g: num('weight_g'),
    chip: formData.get('chip')?.toString().trim() || '—',
    wifi: formData.get('wifi')?.toString().trim() || '—',
    buy_url: formData.get('buy_url')?.toString().trim() || null,

    // DATA V1
    announcement_date: str('announcement_date'),
    status: str('status') || 'released',
    dimensions: str('dimensions'),
    source_primary: str('source_primary'),
    source_secondary: str('source_secondary'),
    source_checked_at: str('source_checked_at'),
    data_confidence: str('data_confidence'),
    notes: str('notes'),
  };
}

function isValid(data) {
  return Boolean(
    data.brand_id &&
      data.gamme &&
      data.name &&
      data.tagline &&
      data.release_date &&
      data.weight_g !== null &&
      data.max_resolution &&
      data.media_format
  );
}

function revalidateConsoleCaches(brandId, consoleId) {
  revalidatePath('/admin');
  revalidatePath('/admin/consoles');
  revalidatePath('/admin/brands');
  revalidatePath('/');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/fr/comparer');
  revalidatePath('/en/comparer');
  revalidatePath('/fr/comparaisons');
  revalidatePath('/en/comparaisons');
  revalidatePath('/fr/annees');
  revalidatePath('/en/annees');
  revalidatePath('/fr/technologies');
  revalidatePath('/en/technologies');
  if (brandId) {
    revalidatePath(`/fr/marques/${brandId}`);
    revalidatePath(`/en/marques/${brandId}`);
    revalidatePath(`/marques/${brandId}`);
  }
  if (consoleId) {
    revalidatePath(`/fr/consoles/${consoleId}`);
    revalidatePath(`/en/consoles/${consoleId}`);
    revalidatePath(`/consoles/${consoleId}`);
  }
}

export async function createConsole(formData) {
  const data = parseConsoleForm(formData);
  if (!isValid(data)) redirect('/admin/consoles/new?error=missing');

  const idRaw = formData.get('id')?.toString().trim();
  const id = slugify(idRaw || `${data.brand_id}-${data.name}`);
  if (!id) redirect('/admin/consoles/new?error=missing');

  let image_url = null;
  const file = formData.get('image');
  if (file && file.size > 0) {
    try {
      image_url = await uploadImage(file, 'consoles');
    } catch (e) {
      redirect(`/admin/consoles/new?error=${encodeURIComponent(e.message)}`);
    }
  }

  data.image_url = image_url;
  data.image_count = image_url ? 1 : 0;
  Object.assign(data, computeQualityScore(data));

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('consoles').insert({ id, ...data });
  if (error) redirect(`/admin/consoles/new?error=${encodeURIComponent(error.message)}`);

  revalidateConsoleCaches(data.brand_id, id);
  redirect('/admin/consoles');
}

export async function updateConsole(id, formData) {
  const data = parseConsoleForm(formData);
  if (!isValid(data)) redirect(`/admin/consoles/${id}?error=missing`);

  const supabase = getSupabaseAdmin();

  const file = formData.get('image');
  if (file && file.size > 0) {
    try {
      data.image_url = await uploadImage(file, 'consoles');
      data.image_count = 1;
    } catch (e) {
      redirect(`/admin/consoles/${id}?error=${encodeURIComponent(e.message)}`);
    }
  } else {
    // Pas de nouvelle image envoyée : on récupère l'image_url déjà en base pour
    // que le score qualité reste correct (sinon "pas de nouveau fichier" serait
    // à tort compté comme "aucune image").
    const { data: existing } = await supabase.from('consoles').select('image_url').eq('id', id).single();
    data.image_url = existing?.image_url ?? null;
    data.image_count = data.image_url ? 1 : 0;
  }
  Object.assign(data, computeQualityScore(data));

  const { error } = await supabase.from('consoles').update(data).eq('id', id);
  if (error) redirect(`/admin/consoles/${id}?error=${encodeURIComponent(error.message)}`);

  revalidateConsoleCaches(data.brand_id, id);
  redirect('/admin/consoles');
}

// Appelée directement depuis le composant client (pas de <form action>), donc pas de redirect().
// files[i] est associé à consoleIds[i] (même ordre d'insertion dans le FormData).
export async function bulkUploadImages(formData) {
  const files = formData.getAll('files');
  const consoleIds = formData.getAll('consoleIds');
  const supabase = getSupabaseAdmin();
  const brandIds = new Set();

  const results = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const consoleId = consoleIds[i]?.toString();
    if (!file || file.size === 0 || !consoleId) continue;

    try {
      const image_url = await uploadImage(file, 'consoles');
      const { data: current } = await supabase.from('consoles').select('*').eq('id', consoleId).single();
      const patch = {
        image_url,
        image_count: 1,
        ...computeQualityScore({ ...current, image_url }),
      };
      const { data, error } = await supabase
        .from('consoles')
        .update(patch)
        .eq('id', consoleId)
        .select('brand_id')
        .single();
      if (error) throw error;
      if (data?.brand_id) brandIds.add(data.brand_id);
      results.push({ filename: file.name, consoleId, ok: true });
    } catch (e) {
      results.push({ filename: file.name, consoleId, ok: false, error: e.message });
    }
  }

  brandIds.forEach((bId) => revalidateConsoleCaches(bId));
  if (brandIds.size === 0) revalidateConsoleCaches();

  return results;
}

// Appelée directement depuis le composant client avec le payload JSON du CSV parsé
// (pas de <form action>, donc pas de redirect()). Revalide la validation côté serveur
// par sécurité — ne fait jamais confiance aux données déjà validées côté client.
export async function importConsolesCsv(payload) {
  const rawRows = Array.isArray(payload?.rawRows) ? payload.rawRows : [];
  const overwrite = Boolean(payload?.overwrite);
  if (rawRows.length === 0) return [];

  const supabase = getSupabaseAdmin();
  const [{ data: brands }, { data: existing }] = await Promise.all([
    supabase.from('brands').select('id'),
    supabase.from('consoles').select('id'),
  ]);
  const existingIds = (existing || []).map((e) => e.id);

  const results = [];
  const brandIds = new Set();

  for (const raw of rawRows) {
    const { id, name, data, errors, isDuplicate } = validateCsvRow(raw, { brands: brands || [], existingIds });

    if (errors.length > 0) {
      results.push({ id: id || '?', name, ok: false, error: errors.join(', ') });
      continue;
    }
    if (isDuplicate && !overwrite) {
      results.push({
        id,
        name,
        ok: false,
        error: 'id déjà existant (ignoré — coche "écraser les doublons" pour le mettre à jour)',
      });
      continue;
    }

    try {
      let error;
      if (isDuplicate) {
        // Le CSV ne transporte pas d'image (gérée séparément via l'import d'images
        // en masse) : on préserve image_url existant pour ne pas fausser le score
        // qualité à chaque écrasement par CSV.
        const { data: current } = await supabase.from('consoles').select('image_url').eq('id', id).single();
        data.image_url = current?.image_url ?? null;
        data.image_count = data.image_url ? 1 : 0;
        Object.assign(data, computeQualityScore(data));
        ({ error } = await supabase.from('consoles').update(data).eq('id', id));
      } else {
        ({ error } = await supabase.from('consoles').insert({ id, ...data }));
      }
      if (error) throw error;
      brandIds.add(data.brand_id);
      results.push({ id, name, ok: true, updated: isDuplicate });
    } catch (e) {
      results.push({ id, name, ok: false, error: e.message });
    }
  }

  brandIds.forEach((bId) => revalidateConsoleCaches(bId));
  if (brandIds.size === 0) revalidateConsoleCaches();

  return results;
}

export async function deleteConsole(id, brandId) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('consoles').delete().eq('id', id);
  if (error) redirect(`/admin/consoles?error=${encodeURIComponent(error.message)}`);

  revalidateConsoleCaches(brandId, id);
  redirect('/admin/consoles');
}

// Importation par lot de liens d'achats (CSV compact : id, buy_url)
export async function importBuyLinksCsv(payload) {
  const rawRows = Array.isArray(payload?.rawRows) ? payload.rawRows : [];
  if (rawRows.length === 0) return [];

  const supabase = getSupabaseAdmin();
  const results = [];
  const brandIds = new Set();

  for (const raw of rawRows) {
    const id = raw.id?.toString().trim();
    const buy_url = raw.buy_url?.toString().trim();

    if (!id || !buy_url) {
      results.push({ id: id || '?', ok: false, error: 'ID ou lien d\'achat manquant' });
      continue;
    }

    try {
      const { data, error } = await supabase
        .from('consoles')
        .update({ buy_url })
        .eq('id', id)
        .select('brand_id, name')
        .single();

      if (error) throw error;
      if (data?.brand_id) brandIds.add(data.brand_id);
      results.push({ id, name: data?.name || id, ok: true, buy_url });
    } catch (e) {
      results.push({ id, ok: false, error: e.message });
    }
  }

  brandIds.forEach((bId) => revalidateConsoleCaches(bId));
  if (brandIds.size === 0) revalidateConsoleCaches();

  return results;
}

