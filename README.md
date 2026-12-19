# Portfolio — VEGBE Koffi Alex (React)

Version React (Vite) du portfolio :

- **Bilingue FR / EN** et **mode clair / sombre** (initialisé selon `prefers-color-scheme`, puis choix mémorisés, avec mise à jour de `theme-color`)
- **Palette** : noir profond, bleu nuit, bleu électrique, cyan (tokens en haut de `src/styles/global.css`)
- **Accessibilité** : lien d’évitement vers le contenu principal, bandeau défilant pausable et respectueux de `prefers-reduced-motion`, contrastes conformes WCAG AA
- **Sections** : Accueil (badge de disponibilité), À propos, Services, Projets bilingues, offres, actualités, compétences, parcours, défis interactifs et contact
- **Défis** : trouver les bugs dans des programmes Arduino ou des pages Web (score, chrono, record local)
- **Mini-applications** en chargement différé (`lazy` + `Suspense`) : Lettres Mystères (avec classement Supabase temps réel) et Calculateur de prêt
- Formulaire de contact (Supabase et notification Formspree), images WebP optimisées, transitions animées (`framer-motion`)
- Actualités, articles, projets, paramètres du site, médias et messages gérés depuis l’espace admin protégé avec Supabase

## Scripts

```bash
npm install
npm run dev        # Serveur de développement Vite
npm run build      # Build de production dans dist/
npm run preview    # Prévisualisation locale du build
npm run lint       # Vérification ESLint sur src/
npm run format     # Formatage Prettier sur le dépôt
npm run optimize:images # Génération WebP sans écraser les originaux
npm test           # Exécution unique des tests Vitest
npm run test:watch # Tests Vitest en mode interactif
```

Les vérifications lint, tests unitaires et build sont également exécutées automatiquement par GitHub Actions (`.github/workflows/ci.yml`) sur les changements vers `main` et les pull requests.

## Structure du projet

```text
├── public/
│   ├── documents/       # Documents téléchargeables (ex. cv.pdf)
│   ├── images/          # Images WebP/JPEG optimisées et og-cover.jpg
│   ├── robots.txt
│   └── sitemap.xml      # Généré avant le build
├── vercel.json          # Repli SPA et en-têtes HTTP
├── docs/                # Guides d’installation et d’administration
├── scripts/             # Génération du sitemap et optimisation d’images
├── supabase/
│   ├── functions/       # Vérification Turnstile et enregistrement des messages
│   └── migrations/      # Schéma versionné et politiques RLS
├── src/
│   ├── components/      # Sections et composants UI, dont l’administration
│   ├── content/         # Contenu Markdown éditorial de repli
│   ├── context/         # Langue, thème et paramètres publics
│   ├── data/            # Contenu statique de repli
│   ├── i18n/            # Traductions FR / EN
│   ├── pages/           # Pages React
│   ├── services/        # SEO, contenu, projets et clients Supabase
│   └── styles/          # Feuilles CSS
└── package.json
```

L’espace d’administration permet de gérer les publications bilingues, projets, paramètres publics, médias, messages et journaux d’activité via Supabase Auth, Postgres et Storage. Suivez [`docs/INSTALLATION.md`](./docs/INSTALLATION.md), puis le guide [`docs/ADMINISTRATION.md`](./docs/ADMINISTRATION.md). Seule la clé publique Supabase (`sb_publishable_…` ou clé anon historique) est utilisée dans le navigateur; n’exposez jamais une clé `service_role`.

## Référencement Google

La page expose des métadonnées Open Graph (incluant `og:locale` dynamique et `public/images/og-cover.jpg` 1200×630), Twitter, des balises `hreflang`, une URL canonique par route (`BrowserRouter`), un fichier `robots.txt`, un sitemap XML et des données structurées `Person`. L’URL canonique est définie par `VITE_SITE_URL` dans l’environnement de build.

Pour vérifier le site dans Google Search Console :

1. Ajoutez la propriété de préfixe d’URL `https://alexvegbe.vercel.app/`.
2. Choisissez la méthode de vérification par fichier HTML et placez le fichier fourni par Google à la racine de `public/`, sans modifier son nom ni son contenu.
3. Configurez `VITE_SITE_URL=https://alexvegbe.vercel.app` dans les environnements de production et de prévisualisation Vercel.
4. Déployez le site et vérifiez que `https://alexvegbe.vercel.app/google0f1f18ed7552a10d.html` affiche le texte de vérification.
5. Validez la propriété dans Search Console, puis soumettez `https://alexvegbe.vercel.app/sitemap.xml` dans **Sitemaps**.

## Modifier le contenu
| Je veux changer…                                                    | Fichier |
| ------------------------------------------------------------------- | ------- |
| Textes FR / EN                                                      | `src/i18n/fr.js`, `src/i18n/en.js` |
| Disponibilité (`AVAILABLE`), projets, compétences, parcours (`journey`), CV, contact direct, liens | `src/data/content.js` |
| Code et bugs des défis                                              | `src/data/challenge.js` |
| Couleurs                                                            | haut de `src/styles/global.css` |
| Images, badges et CV                                                | `public/images/`, `public/images/badges/`, `public/documents/cv.pdf` |

### Ajouter un badge au parcours

1. Placez l’image WebP du badge dans `public/images/badges/`.
2. Ajoutez une entrée dans le tableau `journey` (trié du plus récent au plus ancien) dans `src/data/content.js` avec `{ id, date, precision: 'day' | 'month', issuer: 'cisco' | 'dclic', image }`.
3. Ajoutez `title` et `desc` correspondants sous `journey.items.<id>` dans `src/i18n/fr.js` et `src/i18n/en.js`.

## Déploiement Vercel

- Framework : Vite
- Commande de build : `npm run build`
- Dossier publié : `dist`
- Version Node.js : `20.19+`
- Le fichier [`vercel.json`](./vercel.json) fournit le repli SPA nécessaire à `BrowserRouter` et les en-têtes de sécurité.
- Configurez les variables Supabase et `VITE_SITE_URL` dans les paramètres du projet Vercel.

En production, `VITE_SITE_URL` doit être `https://alexvegbe.vercel.app`. Mettez-la à jour si vous connectez un autre domaine personnalisé.
