# Myanmar Property Portal — Web (`property-portal-web`)

React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui frontend for the Myanmar Property Portal (Yangon & Mandalay).

## Prerequisites

- Node.js 22+
- `property-portal-api` running locally (default `http://localhost:4000`)

## Setup

1. Copy `.env.example` to `.env` (already configured for local development):

```bash
cp .env.example .env
```

`VITE_API_URL` should point to the API origin without `/api/v1` (e.g. `http://localhost:4000`).

2. Install dependencies (if not already installed):

```bash
npm install
```

## Scripts

- `npm run dev` — Start Vite dev server at `http://localhost:5173`
- `npm run build` — Typecheck (`tsc -b`) and build production bundle to `dist/`
- `npm run lint` — Run ESLint across the project
- `npm test` — Run Vitest unit tests (`formatLakhs` and Zod listing schemas)
- `npm run format` — Format code with Prettier

## Routes

- `/` — Home (hero search, latest Sale & Rent listings, popular townships)
- `/buy`, `/rent` — Search & filter properties (URL-synced filters, sort, pagination)
- `/listings/:id` — Property detail (carousel + lightbox, key facts, Phone/Viber/Messenger contact card, report dialog)
- `/users/:id` — Public lister profile & active listings
- `/login`, `/register` — Authentication
- `/dashboard` — My Listings (status tabs, edit, mark sold/rented, renew, delete)
- `/dashboard/listings/new`, `/dashboard/listings/:id/edit` — Multi-step property wizard
- `/dashboard/profile` — Profile, Viber/Messenger settings, and agent verification request
- `/admin` — Admin stats, listing moderation queue, agent verification requests, and reports
