# Project Guide

## Architecture

This project is a Netlify-hosted TanStack Start application for the VIGS Baby Woojer music store. React renders the single-page experience, TanStack Router provides file-based routes, and Tailwind CSS plus custom CSS handle styling.

## Key Directories

- `src/routes/` contains the page and API routes.
- `src/styles.css` contains the complete visual system and responsive layout.
- `db/` contains the Drizzle schema and Netlify Database client.
- `netlify/database/migrations/` contains deploy-time database migrations.
- `public/` contains static assets served from the site root.

## Conventions

- Use TypeScript in strict mode and keep route components in `src/routes/`.
- Use PascalCase for components and camelCase for helpers and state.
- Reuse the CSS variables in `src/styles.css` instead of introducing isolated colors.
- Keep user-facing copy in French.
- Prefer accessible native controls and preserve visible focus states.

## Data

The video catalogue is stored in Netlify Database through Drizzle ORM. Schema changes require a generated migration in `netlify/database/migrations/`; never apply migrations manually. The initial migration seeds the launch catalogue.

## Non-Obvious Decisions

- YouTube playback uses the privacy-enhanced `youtube-nocookie.com` embed domain.
- The client falls back to the launch catalogue if the database API is unavailable.
- Checkout and vault actions are intentionally demonstrative; no payment or real withdrawal is processed.

## Commands

- `pnpm dev` starts the local Vite server.
- `pnpm build` creates the production bundle.
- `npx drizzle-kit generate --name <action_name>` creates a migration after schema changes.
