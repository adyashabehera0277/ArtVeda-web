# Art Veda

Art Veda is a web app for discovering art, learning from tutorials, and browsing a simple marketplace. The UI is built with plain HTML, CSS (Tailwind via CDN), and JavaScript. Data is served by [json-server](https://github.com/typicode/json-server) from a single [`db.json`](db.json) file, which acts as a REST API and persists changes while the server is running.

## Features

- **Authentication** — Sign up / sign in with roles (e.g. artist vs collector); session stored in `localStorage` via [`frontend/auth.js`](frontend/auth.js).
- **Feed** — Discovery feed for artworks ([`frontend/feed.html`](frontend/feed.html)).
- **Gallery** — Browse artworks ([`frontend/Gallery.html`](frontend/Gallery.html)).
- **Learning Hub** — Tutorials and articles ([`frontend/learninghub.html`](frontend/learninghub.html)); tutorial detail pages ([`frontend/tutorial-details.html`](frontend/tutorial-details.html)).
- **Marketplace** — Listings with static USD prices ([`frontend/marketplace.html`](frontend/marketplace.html)); demo checkout ([`frontend/marketplace-buy.html`](frontend/marketplace-buy.html)).
- **Profile** — User / artist profile and artwork management ([`frontend/profile.html`](frontend/profile.html), [`frontend/artist-profiles.js`](frontend/artist-profiles.js)).

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)

## Setup

```bash
git clone <your-repo-url>
cd art_veda_final
npm install
```

## Run the app

```bash
npm start
```

This runs json-server on **port 3000**, watches [`db.json`](db.json) for changes, and serves the project root as static files.

Open the app in your browser (examples):

| Page | URL |
|------|-----|
| Landing / auth | http://localhost:3000/frontend/index.html |
| Feed | http://localhost:3000/frontend/feed.html |
| Gallery | http://localhost:3000/frontend/Gallery.html |
| Learning Hub | http://localhost:3000/frontend/learninghub.html |
| Marketplace | http://localhost:3000/frontend/marketplace.html |
| Profile | http://localhost:3000/frontend/profile.html |

Most app areas expect you to be signed in; [`frontend/app-routes.js`](frontend/app-routes.js) redirects unauthenticated users to the auth flow where configured.

## API (json-server)

Base URL: `http://localhost:3000`

Main resources in [`db.json`](db.json):

| Resource | Description |
|----------|-------------|
| `/users` | Accounts (username, email, role, etc.) |
| `/artist_profiles` | Artist profile metadata |
| `/artworks` | Artwork posts |
| `/tutorials`, `/tutorial_steps` | Learning content |
| `/articles` | Articles (may be empty) |
| `/marketplace_listings` | Sale listings (linked to artworks; includes `price_usd`, `status`, `is_for_sale`) |
| `/artwork_likes`, `/artwork_comments` | Social interactions |

Example:

```http
GET http://localhost:3000/marketplace_listings?status=active&is_for_sale=true
```

**Note:** With json-server v1 beta, combining `_sort` and `_order` on some queries can return an empty array. The marketplace client filters via query string and sorts in JavaScript to avoid that.

## Project layout

```
art_veda_final/
├── db.json                 # API data (edited by json-server at runtime)
├── package.json
├── frontend/               # HTML, JS, client assets
│   ├── index.html
│   ├── feed.html / feed.js
│   ├── Gallery.html
│   ├── learninghub.html
│   ├── marketplace.html / marketplace.js
│   ├── marketplace-buy.html / marketplace-buy.js
│   ├── profile.html
│   ├── auth.js, app-routes.js
│   └── artist-profiles.js
└── backend/                # Optional server-side helpers (if present)
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start json-server on port 3000 with file watch and static hosting |
| `npm test` | Placeholder (not configured) |

## License

ISC (see [`package.json`](package.json)).
