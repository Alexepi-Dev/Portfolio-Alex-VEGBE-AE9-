# Portfolio — VEGBE Koffi Alex (React)

Version React (Vite) du portfolio :

- **Bilingue FR / EN** et **mode clair / sombre** (initialisé selon `prefers-color-scheme`, puis choix mémorisés, avec mise à jour de `theme-color`)
- **Palette** : noir profond, bleu nuit, bleu électrique, cyan (tokens en haut de `src/styles/global.css`)
- **Accessibilité** : lien d’évitement vers le contenu principal, bandeau défilant pausable et respectueux de `prefers-reduced-motion`, contrastes conformes WCAG AA
- **Sections** : Accueil (badge de disponibilité), À propos (résumé et détails dépliables), Services, Projets (statuts et liens), Actualités (affichées dès qu’une entrée existe), Compétences (niveaux textuels), Parcours (timeline de badges), Défis interactifs, Contact (formulaire avec anti-spam honeypot, lien CV et contacts directs)
- **Défis** : trouver les bugs dans des programmes Arduino ou des pages Web (score, chrono, record local)
- **Mini-applications** en chargement différé (`lazy` + `Suspense`) : Lettres Mystères (avec classement Supabase temps réel) et Calculateur de prêt
- Formulaire de contact (Formspree), images WebP optimisées, transitions animées (`framer-motion`)
- Actualités et articles gérés par Decap CMS, avec contenu Markdown versionné dans Git

## Scripts

```bash
npm install
npm run dev        # Serveur de développement Vite
npm run build      # Build de production dans dist/
npm run preview    # Prévisualisation locale du build
npm run lint       # Vérification ESLint sur src/
npm run format     # Formatage Prettier sur le dépôt
npm test           # Exécution unique des tests Vitest
npm run test:watch # Tests Vitest en mode interactif
```

Les vérifications lint, tests unitaires et build sont également exécutées automatiquement par GitHub Actions (`.github/workflows/ci.yml`) sur les changements vers `main` et les pull requests.

## Structure du projet

```text
├── public/
│   ├── admin/           # Interface et configuration Decap CMS
│   ├── documents/       # Documents téléchargeables (ex. cv.pdf)
│   ├── images/          # Images WebP/JPEG optimisées et og-cover.jpg
│   ├── _headers         # En-têtes Netlify (CSP Report-Only + version enforce commentée)
│   ├── robots.txt
│   ├── sitemap.xml
│   └── theme-init.js    # Initialisation du thème avant le rendu React
├── src/
│   ├── components/      # Sections et composants UI
│   ├── content/         # Contenu Markdown éditorial (actualites/, articles/)
│   ├── context/         # SettingsContext (langue et thème)
│   ├── data/            # Données projets, compétences, défis, dictionnaire de mots
│   ├── i18n/            # Traductions FR / EN (fr.js, en.js)
│   ├── pages/           # Pages (Home, EditorialPage, AnagramGame, LoanCalculator)
│   ├── services/        # SEO, contenu éditorial, calcul de prêt, classement Supabase
│   └── styles/          # Feuilles CSS (global, sections, apps, editorial)
├── supabase/
│   ├── migrations/      # Migrations SQL (plafonnement des scores RLS)
│   └── schema.sql       # Schéma complet du classement Supabase
└── netlify.toml         # Configuration build, Node 24 et redirections SPA
```

## Référencement Google

La page expose des métadonnées Open Graph (incluant `og:locale` dynamique et `public/images/og-cover.jpg` 1200×630), Twitter, des balises `hreflang`, une URL canonique par route (`BrowserRouter`), un fichier `robots.txt`, un sitemap XML et des données structurées `Person`.

Pour vérifier le site dans Google Search Console :

1. Ajoutez la propriété `https://alexvegbeae9.netlify.app/`.
2. Choisissez la méthode de vérification par balise HTML.
3. Copiez uniquement la valeur du paramètre `content`.
4. Placez cette valeur dans `VITE_GOOGLE_SITE_VERIFICATION` du fichier `.env.local`.
5. Reconstruisez et déployez le site, puis validez la propriété dans Search Console.
6. Soumettez l’adresse `https://alexvegbeae9.netlify.app/sitemap.xml` dans le menu **Sitemaps**.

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

La configuration et les étapes d’activation de Decap CMS sont décrites dans [`docs/DECAP-CMS-SETUP.md`](./docs/DECAP-CMS-SETUP.md). L’authentification Turbo doit être configurée avant d’utiliser `/admin/`.

## Déploiement Netlify
Site : [alexvegbeae9.netlify.app](https://alexvegbeae9.netlify.app/).

La configuration est versionnée dans [`netlify.toml`](./netlify.toml) :

- Commande de build : `npm run build`
- Dossier publié : `dist`
- Version de Node.js : `24`
- Redirections SPA pour `BrowserRouter` (`/* -> /index.html` en statut `200`, avec pass-through sur `/admin/* -> /admin/index.html`) ; les anciens liens `#/...` sont automatiquement redirigés côté client.

Le fichier `public/_headers` est copié par Vite à la racine de `dist` et configure une CSP en mode `Report-Only`, avec la version `Content-Security-Policy` prête en commentaire. Après déploiement, vérifiez les éventuelles violations dans la console du navigateur sur le portfolio et `/admin/` avant d’activer la version stricte.
