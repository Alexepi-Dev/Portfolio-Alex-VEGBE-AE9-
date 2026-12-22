# Administration Supabase

L’espace de gestion se trouve sur `/ae9`. L’ancien CMS Decap et les anciennes routes d’administration ont été retirés. Configurez Supabase et créez un premier administrateur comme décrit dans [`INSTALLATION.md`](./INSTALLATION.md).

## Accès et sécurité

- Le raccourci clavier `Ctrl+Alt+A` ouvre `/ae9`; il ne contourne pas la connexion administrateur.
- Connexion Supabase Auth par adresse e-mail et mot de passe.
- L’accès est refusé si l’UUID de l’utilisateur n’est pas dans `public.admin_users`.
- Les tables et objets Storage sont protégés par RLS et les politiques administrateur.
- La récupération de mot de passe utilise l’e-mail Supabase Auth.
- Une session inactive est fermée après 10 minutes.
- La clé publique Supabase peut être présente dans le navigateur; n’exposez jamais `service_role`.
- La connexion d’administration passe par la fonction Edge `admin-sign-in`. Après 3 échecs en 3 minutes, toutes les connexions via le formulaire sont bloquées pendant 5 minutes. Aucun e-mail ni adresse IP n’est conservé; un événement de verrouillage est ajouté à **Activité**.
- La fonction doit être déployée avec les origines du site dans `ALLOWED_ORIGINS`. Les limites natives Supabase Auth restent nécessaires pour les appels directs à l’API Auth, qui ne passent pas par le formulaire du site.

## Sections

### Tableau de bord et publications

Les publications incluent actualités et articles. Elles restent gérables ici, mais leurs pages publiques (`/actualites` et `/articles`) sont désactivées. L’éditeur permet :

- titres, résumés et corps en français et en anglais;
- URL, catégorie, mots-clés, image et date;
- contenu Markdown avec aperçu assaini;
- brouillon, publication immédiate ou date/heure de publication planifiée;
- recherche, filtres, pagination, modification et suppression.

Les contenus Markdown versionnés dans `src/content/` restent disponibles comme repli local. Les lignes publiées depuis Supabase remplacent celles de même URL.

### Projets

Les projets comportent un titre, résumé, textes alternatifs, défi et résultat bilingues, image, galerie, technologies, état, ordre et liens. Les huit projets historiques présents dans le site sont importés dans Supabase à la première ouverture de cette section si la table est vide; leurs identifiants et contenus bilingues sont conservés. Les projets restent en brouillon jusqu’à ce que **Publier ce projet** soit activé. Les projets sans URL personnalisée utilisent la page `/projets/<identifiant>`.

### Messages

Les messages du formulaire sont stockés dans `contact_messages` avec l’acceptation de la politique de confidentialité et son horodatage. L’administrateur peut les filtrer, paginer, marquer comme traités, rouvrir, supprimer ou répondre par e-mail. Une limite Postgres empêche plus de trois insertions associées à la même adresse en quinze minutes.

Le formulaire envoie aussi une notification via Formspree. Configurez et surveillez ce service indépendamment de Supabase.

### Médias

Les images sont placées dans le bucket public `editorial-media` et limitées à 10 Mo. L’interface prend en charge la recherche, la pagination, la copie d’URL, la modification du texte alternatif et la suppression. Les textes alternatifs sont enregistrés dans `media_meta`.

Les CV PDF utilisent le bucket public `documents`, limité à 10 Mo. Chargez le CV depuis **Paramètres**, puis enregistrez son URL.

### Paramètres et activité

Les paramètres publics modifiables sont la disponibilité, l’e-mail, le téléphone, WhatsApp, la localisation, le CV et les liens sociaux. Ils sont lus depuis `site_settings` et remplacent les valeurs de repli du code. L’e-mail et le téléphone publics initialisés sont ceux fournis par le propriétaire; les blocs correspondants sont masqués si ces valeurs sont effacées.

**Activité** affiche les 50 dernières créations, modifications, publications, suppressions et réceptions de message. Le corps et l’adresse e-mail des messages ne sont pas copiés dans les détails du journal.

### Verrouillage de connexion

Appliquez la migration `supabase/migrations/20261218100000_admin_login_lockout.sql`, puis déployez la fonction :

```bash
npx supabase functions deploy admin-sign-in --project-ref rrpwemkcyqjjhtmmwfsh --no-verify-jwt
```

Configurez `ALLOWED_ORIGINS` avec les origines exactes autorisées (séparées par des virgules, sans slash final), notamment les domaines de production et les URL de développement utilisées. Exemple PowerShell :

```powershell
npx supabase secrets set 'ALLOWED_ORIGINS=https://<domain-public>,http://localhost:5173,http://localhost:4173' --project-ref rrpwemkcyqjjhtmmwfsh
```

Ajoutez à cette liste toute autre origine nécessaire, sans écraser celles déjà utilisées par d’autres fonctions. Sans origine autorisée, la fonction refuse les requêtes. Elle utilise aussi les secrets Supabase `SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` fournis dans son environnement; ne les ajoutez pas au code client. Les erreurs ne sont comptées que lorsque Supabase Auth rejette les identifiants. Une authentification Supabase valide qui n’appartient pas à `admin_users` ne crée pas de session d’administration.

## Informations encore à compléter par le propriétaire

- Coordonnées, URL WhatsApp, CV et éventuels prix/délais des offres.
- Informations vérifiées des mentions légales et de la politique de confidentialité.
- Clés et origines autorisées pour Turnstile si l’anti-spam est activé.
- Domaines tiers à autoriser avant de passer la CSP de Report-Only à stricte.

Les offres, FAQ, témoignages et textes institutionnels restent dans les dictionnaires FR/EN du site; ne publiez pas de tarif, témoignage ou information légale non validé.
