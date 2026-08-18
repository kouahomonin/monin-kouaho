# VIGS Baby Woojer Store

Site officiel or, ivoire et noir de VIGS Baby Woojer. L’expérience réunit une page d’accueil éditoriale, un lecteur vidéo intégré, une playlist filtrable, une interface de publication, une boutique d’accès et un coffre propriétaire de démonstration.

## Technologies

- TanStack Start et React 19
- TanStack Router
- Tailwind CSS 4 et CSS personnalisé
- Netlify Database avec Drizzle ORM
- Netlify pour l’hébergement et les routes serveur

## Lancer localement

Prérequis : Node.js 22 et pnpm.

```bash
pnpm install
pnpm dev
```

Le serveur Vite démarre par défaut sur `http://localhost:3000`. Pour reproduire l’environnement Netlify local avec les routes serveur et la base de données, utilise :

```bash
netlify dev --port 8889
```

## Données

Le catalogue vidéo est défini dans `db/schema.ts`. Les migrations sont générées dans `netlify/database/migrations/` et appliquées automatiquement lors du déploiement Netlify.

## Limites actuelles

Les boutons d’achat et de retrait présentent le parcours visuel, mais ne déclenchent aucun paiement ni virement réel. Le mode propriétaire est une interaction d’interface et ne remplace pas une authentification de production.
