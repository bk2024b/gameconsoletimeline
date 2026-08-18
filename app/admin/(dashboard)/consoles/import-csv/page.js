import Link from 'next/link';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import CsvImportForm from '@/components/admin/CsvImportForm';

export const dynamic = 'force-dynamic';

export default async function ImportCsvPage() {
  const supabase = getSupabaseAdmin();
  const [{ data: brands }, { data: consoles }] = await Promise.all([
    supabase.from('brands').select('id, name').order('name'),
    supabase.from('consoles').select('id'),
  ]);

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="font-display font-bold text-2xl">Import CSV</h1>
        <Link href="/admin/consoles" className="text-xs text-dim hover:text-accent">
          ← Retour aux consoles
        </Link>
      </div>

      <p className="text-sm text-dim mb-6 max-w-2xl">
        Colonnes attendues : <code>id</code> (optionnel), <code>brand_id</code>, <code>gamme</code>, <code>name</code>,{' '}
        <code>tagline</code>, <code>tagline_en</code> (optionnel), <code>release_date</code> (AAAA-MM-JJ), <code>price</code>, <code>marquant</code>,{' '}
        <code>generation</code>, <code>cpu</code>, <code>gpu</code>, <code>storage_gb</code>,{' '}
        <code>max_resolution</code>, <code>ray_tracing</code>, <code>backward_compat</code>,{' '}
        <code>media_format</code>, <code>online_service</code>, <code>units_sold_million</code>, <code>weight_g</code>{' '}
        (voir le gabarit <code>consoles-modele.csv</code> pour la liste complète). Marques disponibles :{' '}
        {(brands || []).map((b) => b.id).join(', ')}.
      </p>

      <CsvImportForm brands={brands || []} existingIds={(consoles || []).map((e) => e.id)} />
    </>
  );
}
