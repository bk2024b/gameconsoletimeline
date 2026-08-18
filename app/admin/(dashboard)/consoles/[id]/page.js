import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { updateConsole } from '../actions';
import ConsoleForm from '@/components/admin/ConsoleForm';

export const dynamic = 'force-dynamic';

export default async function EditConsolePage({ params, searchParams }) {
  const supabase = getSupabaseAdmin();
  const [{ data: console }, { data: brands }, { data: allConsoles }] = await Promise.all([
    supabase.from('consoles').select('*').eq('id', params.id).single(),
    supabase.from('brands').select('*').order('name'),
    supabase.from('consoles').select('id, brand_id, gamme'),
  ]);
  if (!console) notFound();

  const updateWithId = updateConsole.bind(null, console.id);

  return (
    <>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Link href="/admin/consoles" className="text-dim text-xs hover:text-accent mb-1 inline-block">
            ← Consoles
          </Link>
          <h1 className="font-display font-bold text-2xl">Modifier {console.name}</h1>
        </div>
        <a
          href={`/fr/consoles/${console.id}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-dim hover:text-white px-3 py-1.5 rounded-lg bg-panel border border-line flex items-center gap-1.5"
        >
          <span>↗</span> Voir sur le site
        </a>
      </div>

      {searchParams?.error && (
        <p className="text-rose-400 text-sm mb-4">
          Erreur : {searchParams.error === 'missing' ? 'Champs requis manquants.' : searchParams.error}
        </p>
      )}

      <ConsoleForm
        action={updateWithId}
        brands={brands || []}
        existingConsoles={allConsoles || []}
        defaults={console}
        lockId
        submitLabel="Enregistrer"
      />
    </>
  );
}
