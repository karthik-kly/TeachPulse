# TechPulse frontend

React + Vite client for the TechPulse backend (the `backend 3` version). JavaScript, Tailwind CSS v4,
React Router, Axios and Lucide icons.

## Requirements
- Node.js 22.22.2+, 24.15+ or 26+ (the test tools need this; `dev` and `build` alone work on 20.19+)
- The TechPulse backend and MongoDB

## Run it

**1. Backend** (in the `backend 3` folder)
```bash
npm ci
cp .env.example .env        # set MONGO_URI and JWT_SECRET (32+ characters)
npm run dev                 # http://localhost:5000
```
`CORS_ORIGINS` must contain the frontend origin. The example value `http://localhost:5173` covers `npm run dev`.
For `npm run preview`, add `,http://localhost:4173`.

**2. Frontend** (in this folder)
```bash
npm ci
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:5000
npm run dev                 # http://localhost:5173
```

`VITE_API_BASE_URL` is the backend origin **without** `/api/v1`. It is read at build time, so rebuild after changing it.

| Script | Does |
|---|---|
| `npm run dev` | development server |
| `npm test` | unit tests (API client, protected route, utilities) |
| `npm run build` | production build in `dist/` |
| `npm run preview` | serve the build on port 4173 |

For hosting, serve `dist/` with a fallback to `index.html` for unknown paths, otherwise deep links return 404.

## Getting real news
Without `NEWS_API_KEY` the development backend stores three `[MOCK]` articles from its GNews stand-in,
alongside whatever the RSS feeds return. Set the key in the backend `.env` (never in this project).

## Pages
| Path | Page | Login |
|---|---|---|
| `/` | Latest news with featured section | no |
| `/category/:slug` | One of the eight categories | no |
| `/search?q=` | Keyword search | no |
| `/article/:id` | Story details and link to the publisher | no |
| `/login`, `/register` | Authentication | no |
| `/bookmarks`, `/profile` | Saved stories, account | yes |

`?page=` and `?source=` are kept in the URL, so filtered views can be shared.

## API used (`/api/v1`)
| Call | Used for |
|---|---|
| `GET /news` | home; `page`, `limit`, `source` |
| `GET /news/category/:category` | category pages, related stories |
| `GET /news/search` | search; `q`, `source`, `page`, `limit` |
| `GET /news/:id` | article page |
| `GET /sources` | source filter |
| `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | accounts |
| `GET /bookmarks`, `POST /bookmarks/:articleId`, `DELETE /bookmarks/:articleId` | bookmarks |

Responses are `{ success, message, data }`; `src/services/api.js` unwraps them.

## Behaviour worth knowing
- **Token:** only the JWT is kept, in `localStorage`. A 401 for the current token clears it. A network
  error does not log you out. `localStorage` is readable by injected scripts, so keep a strict
  Content-Security-Policy where you host this.
- **Logout** removes the token in the browser. The backend has no logout or revocation, so a copied token
  stays valid until it expires (`JWT_EXPIRES_IN`, default 1 day).
- **Featured story:** the backend has no featured flag. It is the newest result with an image among the first five.
- **Categories** are listed in `src/utils/categories.js` because there is no categories endpoint.
- **Summaries** are cut to a few hundred characters so feed text never reproduces a full article.
- **Saved state:** there is no "is this bookmarked?" endpoint, so all bookmark ids are loaded at login
  (100 per request).
- **Images** load from publishers' servers. Missing or broken ones show a category cover.

## Structure
```
src/
  assets/      logo
  components/  Navbar, Footer, NewsCard, ArticleFeed, Loading, States (error, empty), ProtectedRoute, ...
  context/     auth, bookmarks, toasts
  hooks/       useAsync (abortable requests), useDocumentTitle
  layouts/     page shell
  pages/
  services/    Axios client and one module per API area
  utils/       categories, formatting, validation
  test/
```
Tailwind v4 is configured in CSS: design tokens are in the `@theme` block of `src/index.css`, and the plugin
is registered in `vite.config.js`. There is no `tailwind.config.js`.
