import { fetchNewsApi } from './newsApiService.js';
import { fetchRss } from './rssService.js';
import { normalizeArticle } from './normalizeService.js';
import { saveArticles } from './articleStore.js';

let running = false;

/** One collection run. Returns { skipped: true } if a run is already in progress. */
export async function runCollection({ fetchers = [fetchNewsApi, fetchRss], save = saveArticles, logger = console } = {}) {
  if (running) {
    logger.warn('[news] Collection skipped: previous run still in progress');
    return { skipped: true };
  }
  running = true;
  const started = Date.now();
  try {
    const settled = await Promise.allSettled(fetchers.map(async (fetcher) => fetcher()));
    const items = [];
    const sources = [];
    for (const result of settled) {
      if (result.status === 'fulfilled') {
        items.push(...result.value.items);
        sources.push(...result.value.reports);
      } else {
        sources.push({ source: 'unknown', ok: false, fetched: 0, error: result.reason?.message });
      }
    }
    const now = new Date();
    const docs = items.map((item) => normalizeArticle(item, now)).filter(Boolean);
    const { inserted, duplicates } = await save(docs);
    const summary = {
      skipped: false,
      fetched: items.length,
      invalid: items.length - docs.length,
      inserted,
      duplicates,
      sources,
      durationMs: Date.now() - started,
    };
    for (const s of sources.filter((s) => !s.ok)) logger.error(`[news] ${s.source} failed: ${s.error}`);
    const allFailed = sources.length > 0 && sources.every((s) => !s.ok);
    logger[allFailed ? 'error' : 'log'](
      `[news] Run ${allFailed ? 'FAILED' : 'finished'}: fetched=${summary.fetched} inserted=${inserted} duplicates=${duplicates} invalid=${summary.invalid} (${summary.durationMs}ms)`
    );
    return summary;
  } catch (err) {
    logger.error(`[news] Run FAILED: ${err.message}`);
    throw err;
  } finally {
    running = false;
  }
}
