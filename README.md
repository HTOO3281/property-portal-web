# HTOO Property Portal — Web (`property-portal-web`)

Web application for the **HTOO Property Portal**, allowing users to browse, search, post, and manage properties for sale and rent in Yangon and Mandalay (with a Myanmar-language UI and light/dark mode support).

---

## Prerequisites

- **Node.js** 22+
- **npm** 10+
- **`property-portal-api`** running locally (default: `http://localhost:4000`)

---

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Set `VITE_API_URL` to your running API origin without `/api/v1` (default `http://localhost:4000`).

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000` | Backend API origin (no trailing slash or `/api/v1`) |

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server (`http://localhost:5173`) |
| `npm run build` | Typecheck and build the production bundle to `dist/` |
| `npm run lint` | Run ESLint across the codebase |
| `npm test` | Run unit tests |
| `npm run format` | Format source files with Prettier |

---

## Features & Pages

- **Home (`/`):** Search by Buy/Rent, city, township, and property type; browse latest listings and popular townships.
- **Browse & Filter (`/buy`, `/rent`):** Filter by township, property type, price range (Lakhs), bedrooms, and furnishing; sort and paginate with URL-synced filters.
- **Property Detail (`/listings/:id`):** Photo gallery with lightbox, price in Lakhs/MMK, property specs, report modal, and direct contact via Phone (masked until clicked), Viber, or Messenger.
- **Lister Profile (`/users/:id`):** Public profile and active listings for an owner or verified agent.
- **Authentication (`/login`, `/register`):** Account sign-in and registration.
- **User Dashboard (`/dashboard`):** Manage your listings by status (`Active`, `Pending`, `Rejected`, `Sold`, `Rented`, `Expired`), mark as sold/rented, renew expired listings, or delete.
- **Post / Edit Property (`/dashboard/listings/new`, `/dashboard/listings/:id/edit`):** Guided 5-step form with photo upload, reordering, and deletion.
- **Profile & Agent Verification (`/dashboard/profile`):** Update contact details (Phone, Viber, Messenger) and submit an agent verification request.
- **Admin Panel (`/admin`):** Platform statistics, listing moderation queue (approve/reject with reason), agent verification requests, and user reports.
