# ConsoleTimeline

L'historique complet des consoles de jeu, marque par marque — cousine de [PhoneTimeline](https://phonetimeline.example)
et [EarbudsTimeline](https://github.com/bk2024b/earbudstimeline) : même logique
(marques → gammes → fiche modèle avec "ADN de la gamme" → comparateur), en Next.js (App Router) +
Supabase, déployable sur Vercel.

## Stack

- **Next.js 14** (App Router, React Server Components)
- **Supabase** (Postgres + accès public en lecture via RLS)
- **Tailwind CSS**
- **next-intl** (FR/EN)
- **Tiptap** (éditeur riche pour les articles de blog en admin)
- **Vercel** pour le déploiement

## 1. Créer le projet Supabase

1. Créez un projet sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécutez `supabase/schema.sql` puis `supabase/seed.sql` (dans cet ordre).
   - `schema.sql` crée les tables `brands`, `consoles` et `articles` avec RLS activé + policies de
     lecture publique.
   - `seed.sql` insère 4 marques (Sony, Microsoft, Nintendo, Sega) et 27 consoles historiques
     (PlayStation 1→5 Pro, Xbox→Series X/S, NES→Switch 2, Master System→Dreamcast).
3. Dans **Project Settings → API**, récupérez `Project URL` et la clé `anon public`.

## 2. Configurer le projet local

```bash
cp .env.local.example .env.local
# puis renseignez NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
# SUPABASE_SERVICE_ROLE_KEY (admin), ADMIN_PASSWORD et ADMIN_SESSION_SECRET

npm install
npm run dev
```

Le site tourne sur http://localhost:3000. Le back-office admin est sur `/admin`.

## 3. Déployer sur Vercel

```bash
npm i -g vercel
vercel
```

Ou via l'UI Vercel : importez le repo GitHub, ajoutez les variables d'environnement dans
**Project Settings → Environment Variables**, puis déployez.

## Structure

```
app/[locale]/
  page.js                        Accueil (stats, waveform, marques, derniers ajouts)
  marques/[brand]/                Page marque (liste des gammes)
  marques/[brand]/[gamme]/        Page gamme (évolution génération par génération)
  consoles/[slug]/                Fiche console + ADN de la gamme + suggestions de comparaison
  comparer/                       Sélecteur de comparaison (redirige vers /comparaisons/[slug])
  comparaisons/[slug]/            Tableau de comparaison complet (CPU, GPU, stockage, ray tracing...)
  annees/, annees/[year]/         Navigation par année de sortie
  technologies/                   Hub : ray tracing, formats média, services en ligne
  trouver-ma-console/              Finder intelligent (budget + priorité → recommandation scorée)
  blog/, blog/[slug]/             Articles evergreen
app/admin/
  (dashboard)/consoles/           CRUD consoles, import CSV, import d'images en masse
  (dashboard)/brands/             CRUD marques
  (dashboard)/articles/           Éditeur d'articles (Tiptap)
components/
  Waveform.js                    Visualisation chronologique par stockage (100% server, liens purs)
  InteractiveTimeline.js         Timeline filtrable (marque, ray tracing, résolution, prix)
  TimelineIntelligenceFinder.js  Le moteur de recommandation budget/priorité
  CompareSelectors.js, QuickCompareSelect.js   Composants client de sélection
lib/
  queries.js, supabase.js, supabaseAdmin.js
  compare.js                     Suggestions de comparaison + bullets de diff
  evolution.js                   Séries annuelles moyennes (stockage, poids, ventes, prix)
  qualityScore.js                Standard DATA V1 : score qualité 0-100 par fiche
  timelineIntelligence.js        Moteur de scoring du finder
  tech.js                        Listes formats média / résolutions / services en ligne
supabase/
  schema.sql, seed.sql
```

## Modèle de données

La table `consoles` couvre : identité (`brand_id`, `gamme`, `name`, `tagline`), chronologie
(`release_date`, `announcement_date`, `status`), prix, specs techniques (`cpu`, `gpu`, `storage_gb`,
`max_resolution`), fonctionnalités (`ray_tracing`, `backward_compat`, `media_format`,
`online_service`), physique (`weight_g`, `dimensions`) et traçabilité (`quality_score`, `qa_status`,
`source_primary`, `source_checked_at`).

## Modifier / ajouter des modèles

Depuis l'admin (`/admin/consoles/new`), ou en ajoutant des lignes dans `consoles` via le SQL Editor
de Supabase / un import CSV (gabarit dans `public/templates/consoles-modele.csv`), en respectant la
même `gamme` pour qu'un nouveau modèle s'intègre à l'historique "ADN" existant. Le score qualité
(`quality_score` / `qa_status`) est recalculé automatiquement à chaque insert/update.
