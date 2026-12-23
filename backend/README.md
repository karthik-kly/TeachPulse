# TechPulse Backend

Backend for TechPulse, a technology news aggregator (Node.js, Express, MongoDB, Mongoose): news collection
and queries, user authentication and bookmarks. The frontend is out of scope.

## Requirements
- Node.js 18.18 or newer
- MongoDB 6+ (local instance or MongoDB Atlas)

## Installation
**`package-lock.json` is out of sync with `package.json`.** It lacks `bcrypt`, `jsonwebtoken`,
`express-rate-limit`, `rss-parser` and `node-cron`, so `npm ci` does not work yet.

One-time fix, on a machine that can reach the npm registry:
```bash
npm install          # installs everything and updates package-lock.json
rm -rf node_modules
npm ci               # must succeed before you commit
npm test
```
Commit the updated `package-lock.json`, then use `npm ci` for later installs.

Configure the environment:
```bash
cp .env.example .env
```
Set `MONGO_URI` and `JWT_SECRET` (at least 32 characters) in `.env`. Never commit that file.

## Running
```bash
npm run dev     # development, restarts on change
npm start       # production
```

The server exits with a clear error if a required variable is missing or MongoDB is unreachable.

## Verify
```bash
curl http://localhost:5000/api/v1/health
```
- `200` with `database.state: "connected"` when healthy.
- `503` with `status: "degraded"` when the database is disconnected.

## Environment variables
| Name | Required | Default | Purpose |
|---|---|---|---|
| MONGO_URI | yes | none | MongoDB connection string |
| PORT | no | 5000 | HTTP port |
| NODE_ENV | no | development | `production` enables terse logs and hides error details |
| CORS_ORIGINS | no | empty (CORS disabled) | Comma-separated allowed frontend origins |
| JSON_BODY_LIMIT | no | 100kb | Max JSON request body size |
| JWT_SECRET | yes | none | Token signing key, at least 32 characters |
| JWT_EXPIRES_IN | no | 1d | Token lifetime, such as `15m`, `12h` or `7d` |
| TRUST_PROXY | no | 0 | Number of reverse proxies in front of the app |

News collection variables are listed under [Settings](#settings). Tests also read `MONGO_URI_TEST`, and the
scheduler reads `NODE_APP_INSTANCE`, which PM2 sets itself.

## Project structure
```
config/        env loading, database connection
models/        Article, User, Bookmark (Mongoose schemas)
controllers/   thin HTTP handlers
routes/        route definitions, mounted under /api/v1
services/      business logic
middleware/    error handler, 404, request validation
utils/         ApiError, response envelopes, asyncHandler
jobs/          scheduled news collection
tests/         node:test suites (see TESTING.md)
app.js         Express app (security, CORS, logging, routes)
server.js      process entry point, DB connect, graceful shutdown
```

## API conventions
Base path: `/api/v1`

Success: `{ "success": true, "message": "Success", "data": {} }`
Failure: `{ "success": false, "message": "Error message" }`

## Authentication and bookmarks

| Endpoint | Auth | Success | Errors |
|---|---|---|---|
| POST /auth/register | no | 201 `{ token, user }` | 400, 409 |
| POST /auth/login | no | 200 `{ token, user }` | 400, 401 |
| GET /auth/me | yes | 200 `{ user }` | 401 |
| POST /bookmarks/:articleId | yes | 201 `{ bookmark }` | 400, 401, 404, 409 |
| GET /bookmarks?page=&limit= | yes | 200 `{ bookmarks, pagination }` | 400, 401 |
| DELETE /bookmarks/:articleId | yes | 200 | 400, 401, 404 |

Send `Authorization: Bearer <token>` on protected routes. Passwords need at least 8 characters, a letter
and a number, and at most 72 bytes (the bcrypt limit). A bookmark whose article was removed is listed with
`article: null` and can still be deleted.

### Rate limits
| Endpoint | Limit per client IP | Counts |
|---|---|---|
| POST /auth/register | 10 per hour | every request |
| POST /auth/login | 10 per 15 minutes | failed requests only |

Over the limit returns `429` with `{ "success": false, "message": "..." }` and a `Retry-After` header.
News, bookmark, health and `/auth/me` routes are not limited.
Behind a reverse proxy, set `TRUST_PROXY` (usually `1`), or all users share one limit. Leave it at `0` otherwise,
or clients can fake their IP.

To protect another route: `router.get('/path', requireAuth, handler)`, then read `req.userId`.

## News engine

### GNews key
1. Register at https://gnews.io/register and copy the key from the dashboard.
2. Set `NEWS_API_KEY=` in `.env`. It stays on the server; never put it in React code.

The free plan (checked December 2026) allows 100 requests/day, 1 request/second and 10 articles per request,
delays articles by 12 hours, and is for non-commercial use only. Paid plans are needed for commercial use
and pagination beyond the first page. Confirm current terms at https://gnews.io before deploying.
One page every 30 minutes uses 48 requests/day, plus one per restart or manual run.

Without a key, development runs store 3 invented articles titled `[MOCK]` with source
`MOCK DATA (not a real provider)`. In production, GNews is skipped instead.
Remove mock rows with `db.articles.deleteMany({ sourceName: /^MOCK DATA/ })`.

### RSS
TechCrunch, The Verge and Ars Technica, configured in `config/news.js`. Each fails independently.
Check each publisher's feed terms before public or commercial use.

### Settings
| Name | Default | Purpose |
|---|---|---|
| NEWS_API_KEY | empty | GNews key |
| NEWS_API_PAGE_SIZE | 10 | Articles per request (plan limit) |
| NEWS_API_MAX_PAGES | 1 | Pages per run (max 5) |
| ENABLE_NEWS_SCHEDULER | true | Set `false` on all but one server |
| NEWS_FETCH_ON_START | true | Collect once at startup |
| COLLECT_TOKEN | empty (disabled) | Enables manual collection outside production |

The scheduler starts once per process and never overlaps runs. PM2 cluster mode schedules on instance 0 only.
With several servers or containers, enable it on exactly one. Production deployments must set `NODE_ENV=production`.

### Endpoints (under `/api/v1`)
| Endpoint | Notes |
|---|---|
| GET /health | 200 when the database is connected, otherwise 503 |
| GET /news | `page`, `limit` (max 100), `category`, `source`, `q` |
| GET /news/:id | 400 for a bad id, 404 if missing |
| GET /news/category/:category | `page`, `limit`, `source`, `q` |
| GET /news/search?q= | `q` required, matches title and description |
| GET /sources | Stored sources with article counts |
| POST /news/collect | Development only, header `x-collect-token` |

Category slugs: `ai-machine-learning`, `programming`, `web-development`, `cybersecurity`, `startups`,
`gadgets`, `cloud-computing`, `general-technology`. Results are newest first; undated articles come last.

```bash
curl -X POST -H "x-collect-token: $COLLECT_TOKEN" http://localhost:5000/api/v1/news/collect
curl "http://localhost:5000/api/v1/news/search?q=security&limit=5"
```

Search uses a case-insensitive regex, which suits small collections; add a text or Atlas Search index as data grows.

## Known limitations
- The lock file is out of date (see Installation).
- Express routing, bcrypt, JWT, rate limiting and MongoDB behaviour have not been run (see TESTING.md).
- Rate limit counters are in memory: per process, and cleared on restart.
- No logout or token revocation; a token stays valid until it expires.
