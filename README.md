# TechPulse

- `backend/`: Express + MongoDB API (the supplied `backend 3`)
- `frontend/`: React + Vite client
- `e2e/`: browser test of both together

## Run locally (Node 22.22.2+ or 24.15+, MongoDB)
```bash
cd backend && npm ci && cp .env.example .env   # set MONGO_URI and JWT_SECRET
npm run dev                                    # http://localhost:5000

# second terminal
cd frontend && npm ci && cp .env.example .env
npm run dev                                    # http://localhost:5173
```

## Environment variables
| Where | Name | Notes |
|---|---|---|
| frontend | `VITE_API_BASE_URL` | backend origin, no `/api/v1`; read at build time; never put secrets here |
| backend | `MONGO_URI`, `JWT_SECRET` | required; secret is 32+ characters |
| backend | `CORS_ORIGINS` | frontend origin(s), comma-separated (not `CLIENT_URL`) |
| backend | `NEWS_API_KEY` | your GNews key (not `GNEWS_API_KEY`) |
| backend | `PORT`, `NODE_ENV`, `TRUST_PROXY`, `JWT_EXPIRES_IN` | see `.env.example` for these and the rest |

## Deploy
1. Database: create a MongoDB Atlas cluster and copy its connection string.
2. Backend (e.g. Render): root `backend`, build `npm ci`, start `npm start`. Set `NODE_ENV=production`,
   `TRUST_PROXY=1`, `MONGO_URI`, `JWT_SECRET`, `NEWS_API_KEY`, `CORS_ORIGINS`.
3. Frontend (e.g. Vercel or Netlify): root `frontend`, build `npm run build`, output `dist`,
   set `VITE_API_BASE_URL` to the backend URL. Deep-link fallbacks are included.
4. Put the final frontend URL in `CORS_ORIGINS` and restart the backend.

News is collected every 30 minutes while the backend process is running. A host that sleeps when idle
will not collect while asleep.

## Tests
```bash
cd backend && MONGO_URI_TEST=mongodb://127.0.0.1:27017/tp_test npm test
cd frontend && npm test
```
Browser test (needs Python Playwright; `seed.mjs` **drops** the database it is pointed at):
```bash
export MONGO_URI=mongodb://127.0.0.1:27017/tp_e2e JWT_SECRET=<32+ chars> \
       CORS_ORIGINS=http://localhost:4173 ENABLE_NEWS_SCHEDULER=false
cd backend && node --input-type=module < ../e2e/seed.mjs && npm start
# second terminal
cd frontend && VITE_API_BASE_URL=http://localhost:5000 npm run build && npm run preview
# third terminal, project root, same JWT_SECRET
python3 e2e/test_e2e.py
```
