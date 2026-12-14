# aviCable — Nuxt 4 / Vuetify 4

Look at the [Nuxt 4 documentation](https://nuxt.com/docs/4.x/getting-started/introduction) to learn more.

## Migration vers Nuxt 4

Le frontend utilise Nuxt 4.5 et nécessite Node.js 22.19+ (branche 22),
24.11+ (branche 24), ou 26+. Nuxt est limité à la branche 4.5, car Nuxt 4.6
nécessite Node.js 22.22.3+ ou 24.15+.

La configuration `srcDir: '.'` conserve les répertoires `pages`, `components`,
`layouts`, `plugins`, `middleware`, `composables` et `store` à la racine.
Les traductions restent dans `i18n/locales` et les fichiers publics dans `public`.
La réactivité profonde de `useAsyncData` / `useFetch` est conservée pour les
modifications des objets cartographiques. TypeScript utilise les quatre projets
générés par Nuxt 4. ESLint utilise uniquement `eslint.config.mjs`.
Le module abandonné `@invictus.codes/nuxt-vuetify` est remplacé par
`vite-plugin-vuetify` ; `plugins/vuetify.ts` configure toujours le thème,
les composants et l'adaptateur de dates.
Les images Docker utilisent Node 22 et installent le verrouillage avec `npm ci`.

Après installation, vérifier la compilation avec `npm run build`. Vérifier aussi
la connexion, les cartes, l'édition des infrastructures et mortalités,
les traductions et l'installation/mise à jour de la PWA dans un navigateur.

## Migration vers Vuetify 4

Vuetify est mis à jour vers la version stable 4.2.4. `VDateInput` et
`VFileUpload` utilisent les exports stables `vuetify/components`.
Les classes de typographie suivent Material Design 3 ; la grille utilise
`density`, `gap` et les classes d'alignement. La vue carte/données conserve
une séparation sans espace avec `gap="0"`. Les notifications utilisent
`min-height` à la place de `multi-line`.

Les nouveaux points de rupture et ombres de Vuetify 4 sont utilisés. Le thème
clair et l'adaptateur de dates date-fns sont conservés. Un reset CSS ciblé
conserve les marges des éléments HTML, et les composants de superposition
sont précompilés ensemble pour le serveur de développement.

Vérifier visuellement les tailles de texte, les grilles sur mobile et bureau,
les menus dans les dialogues, les calendriers et le téléversement des images.

## Setup

Make sure to install the dependencies:

```bash
# yarn
yarn install

# npm
npm install

# pnpm
pnpm install
```

## Development Server

Start the development server on `http://localhost:3000`

```bash
npm run dev
```

## Production

Build the application for production:

```bash
npm run build
```

Locally preview production build:

```bash
npm run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/4.x/getting-started/deployment) for more information.
