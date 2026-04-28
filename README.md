# Apt Board

A map-first apartment hunting board. Pin apartments to a Leaflet map, drag them
between **Interested → Toured → Applied → Pass** columns, and keep notes,
ratings, and photos for each one. Everything is stored locally in your browser.

## Features

- 🗺️ Interactive map (Leaflet + OpenStreetMap) — click to drop a new apartment
- 📋 Drag-and-drop kanban board with four pipeline stages
- ⭐ Star ratings, notes, and details per apartment
- 📍 Geocoded search location to anchor the map
- 🔐 Local accounts with username/password sign-in
- 💾 All data persisted to `localStorage` — no server required

## Tech stack

- React 19 + Vite
- Tailwind CSS v4
- `@hello-pangea/dnd` for drag-and-drop
- `react-leaflet` + Leaflet for the map
- Web Crypto (`SHA-256`) for password hashing

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default `http://localhost:5173`).

## Authentication

On first launch you'll see a sign-in screen. Click **Sign up** to create a
local account — usernames are case-insensitive and passwords must be at least
6 characters.

Accounts and the active session are stored in `localStorage`:

- `apt-users` — `{ username: { passwordHash, createdAt } }`
- `apt-session` — the currently signed-in user

Passwords are hashed with SHA-256 before being stored, but because all data
lives in the browser, this is **not** a substitute for real authentication —
treat it as a personal-device gate, not a security boundary.

To sign out, use the **Sign out** button in the header. To wipe everything
(accounts + board), clear the site's `localStorage`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint over the project |

## Project layout

```
src/
  App.jsx                  # Auth gate → Board
  components/
    Board.jsx              # Map + sidebar + header
    AptMap.jsx             # Leaflet map and markers
    Column.jsx             # One kanban column
    ApartmentCard.jsx      # Card in the sidebar
    CardModal.jsx          # Add / edit modal
    LocationPrompt.jsx     # First-run location picker
    Login.jsx              # Sign in / sign up form
    StarRating.jsx
  hooks/
    useBoard.js            # Board state + localStorage
    useAuth.js             # Local accounts + session
  utils/
    geocode.js             # OSM Nominatim geocoding
```
