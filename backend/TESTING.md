# Testing

## Run
```bash
npm install        # needed once, see README.md (Installation)
npm test
# include database tests (use a disposable database)
MONGO_URI_TEST=mongodb://127.0.0.1:27017/techpulse_test npm test
```

| File | Needs | Covers |
|---|---|---|
| `tests/news.test.js` | packages (uses fakes) | news engine |
| `tests/rateLimit.test.js` | packages | register and login limits |
| `tests/integration.test.js` | packages; MongoDB for one of two tests | RSS parsing, news storage and endpoints |
| `tests/auth.test.js` | packages and MongoDB | authentication and bookmarks |

## Latest run (23 December 2026, Node 22.24.0, npm 10.9.9)
No npm registry access, no installed packages, no MongoDB.

| Check | Passed | Failed | Skipped |
|---|---|---|---|
| `npm ci` | no | yes: `ENOTFOUND registry.npmjs.org` | |
| `node --check` (45 files) | 45 | 0 | 0 |
| `npm test` | 0 | 3 | 2 |

- Failed: the RSS parser test, `tests/news.test.js` and the rate limit test, with packages not installed.
- Skipped (`MONGO_URI_TEST` not set): `auth and bookmark endpoints`, `MongoDB insertion and HTTP endpoints`.

## Earlier runs (not repeated in the latest run)
With temporary stand-ins for the missing packages (not part of the project), the `news`, `integration`
and `auth` test files gave 11 passed, 1 failed (real RSS parser) and 2 skipped. Separate throwaway checks of
auth, token and bookmark logic passed. Stand-ins do not verify the behaviour of the real packages.

## Never run
Rate limiting, auth and bookmark HTTP routes, real database writes and indexes, server startup, live RSS,
live GNews and real cron timing.

## Manual check
Start the server with `COLLECT_TOKEN` set, call `POST /api/v1/news/collect` twice (the second run should
insert almost nothing), then try the endpoints in README.md. Check each source's `ok` flag in the response.
