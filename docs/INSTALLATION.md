# Installation et configuration

## Pré-requis

- Node.js `20.19` ou une version ultérieure compatible avec Vite 8
- npm
- Un projet Supabase pour l’authentification, la base Postgres et le stockage

## Installation locale

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Renseignez les variables dans `.env.local` :

| Variable | Obligatoire | Valeur |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Oui | URL du projet, par ex. `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Oui | Clé `sb_publishable_…` (ou clé anon historique). Ce nom est conservé pour compatibilité. |
| `VITE_SITE_URL` | Recommandée en production | URL canonique publique du site |
| `VITE_TURNSTILE_SITE_KEY` | Facultative | Clé publique Turnstile; à activer uniquement après déploiement de la fonction décrite ci-dessous. |
| `VITE_PLAUSIBLE_DOMAIN` | Facultative | Domaine configuré dans Plausible. |
| `VITE_UMAMI_SCRIPT_URL` | Facultative | URL HTTPS du script de suivi Umami. |
| `VITE_UMAMI_WEBSITE_ID` | Facultative | Identifiant du site Umami. |
| `VITE_GOOGLE_SITE_VERIFICATION` | Facultative | Valeur `content` fournie par Google Search Console. |

`.env.local` est ignoré par Git. Ne placez jamais une clé `service_role`, un secret Turnstile ou un autre secret dans une variable `VITE_*`.

## Migrations Supabase

Le projet de référence est `rrpwemkcyqjjhtmmwfsh`. Les migrations `20261217220203_editorial_admin.sql`, `20261217233753_site_management.sql`, `20261217234017_database_hardening.sql`, `20261218075346_update_site_location.sql`, `20261218080938_game_score_leaderboard.sql`, `20261218083605_daily_site_visits.sql`, `20261218084343_extend_managed_projects.sql` et `20261218085859_add_site_phone.sql` ont été appliquées au projet. La migration de gestion crée les paramètres publics, projets, messages, historique, métadonnées médias et règles RLS/Storage. La migration de durcissement ajoute les index manquants et restreint les fonctions de déclencheur; les migrations suivantes actualisent la localisation, activent le classement du jeu, comptent les navigateurs uniques par jour, complètent les champs des projets administrables et ajoutent le téléphone public aux réglages du site.

Après vérification de la cible et de l’historique, appliquez les migrations locales avec la CLI Supabase :

```bash
npx supabase login
npx supabase link --project-ref rrpwemkcyqjjhtmmwfsh
npx supabase migration list
npx supabase db push
```

La commande `db push` applique toute migration locale non enregistrée. Vérifiez que les versions `20261217220203`, `20261217233753`, `20261217234017`, `20261218075346`, `20261218080938`, `20261218083605`, `20261218084343` et `20261218085859` sont répertoriées avant de continuer. Ne supprimez pas les migrations versionnées et ne réexécutez pas manuellement une migration déjà appliquée.

Le classement de **Lettres Mystères** enregistre les pseudonymes et les scores de tous les joueurs dans `public.game_scores`; les résultats visibles sont limités aux dix meilleurs par langue. La saisie des scores est publique, sans compte, et limitée à 2 000 points par partie.

La page d’administration affiche les visites uniques estimées des 30 derniers jours. Un identifiant aléatoire reste dans le navigateur; seule son empreinte quotidienne est enregistrée dans `public.site_visits`, sans IP ni données de contact. Un même appareil avec plusieurs navigateurs peut compter plusieurs fois.

## Premier administrateur

1. Dans le tableau de bord Supabase, ouvrez **Authentication → Users** et créez le compte administrateur avec l’adresse souhaitée.
2. Copiez l’UUID du nouvel utilisateur.
3. Dans **SQL Editor**, accordez-lui l’accès :

```sql
insert into public.admin_users (user_id)
values ('UUID-DE-L-UTILISATEUR')
on conflict (user_id) do nothing;
```

N’accordez l’accès qu’à des comptes maîtrisés. La vérification d’accès réelle est faite par la table `admin_users` et les politiques RLS, pas seulement par l’interface du navigateur.

## Anti-spam Turnstile

Le formulaire fonctionne sans Turnstile et utilise alors les insertions publiques limitées par RLS et par le déclencheur Postgres. Pour activer Turnstile :

1. Créez des clés Turnstile pour les domaines de production et de prévisualisation voulus.
2. Configurez `VITE_TURNSTILE_SITE_KEY` dans l’environnement de build.
3. Configurez le secret côté Supabase, jamais dans le navigateur :

```bash
npx supabase secrets set TURNSTILE_SECRET_KEY=REPLACE_WITH_SECRET ALLOWED_ORIGINS=https://<domain-public>
npx supabase functions deploy submit-contact-message --project-ref rrpwemkcyqjjhtmmwfsh --no-verify-jwt
```

Pour plusieurs origines, fournissez une liste séparée par des virgules sans slash final. La fonction refuse les origines non listées, valide le jeton auprès de Cloudflare puis enregistre le message. Vérifiez les secrets et la fonction avant d’ajouter la clé publique au build.

Configurez au plus un outil d’audience (Plausible ou Umami). Les scripts sont chargés après le temps de rendu initial; vérifiez les obligations de consentement et mettez à jour la politique de confidentialité avant de les activer.

## Déploiement Vercel et vérifications

Configurez le projet Vercel avec `npm run build` comme commande, `dist` comme dossier de publication et Node.js `20.19+`. Ajoutez les variables publiques Supabase et `VITE_SITE_URL` à l’environnement de build. `vercel.json` gère les routes SPA ainsi que la CSP Report-Only et l’en-tête `X-Robots-Tag` pour l’administration. Actualisez l’URL canonique après avoir choisi le domaine Vercel définitif.

```bash
npm run lint
npm test
npm run build
```

Consultez ensuite [`ADMINISTRATION.md`](./ADMINISTRATION.md) pour utiliser l’interface.
