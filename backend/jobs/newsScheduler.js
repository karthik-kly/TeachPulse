import cron from 'node-cron';
import Article from '../models/Article.js';
import { getNewsConfig } from '../config/news.js';
import { runCollection } from '../services/collectionService.js';

export const SCHEDULE = '*/30 * * * *';
let task = null;

/** Idempotent. Returns true only when this call actually started the schedule. */
export function startNewsScheduler({
  config = getNewsConfig(),
  cronImpl = cron,
  run = runCollection,
  ready = () => Article.init(), // wait for the unique index before first insert
  logger = console,
} = {}) {
  if (task) return false;
  if (!config.schedulerEnabled || !config.isPrimaryInstance) {
    logger.log('[news] Scheduler disabled on this instance');
    return false;
  }
  const safeRun = async () => {
    try {
      await ready();
      await run();
    } catch (err) {
      logger.error(`[news] Scheduled collection error: ${err.message}`);
    }
  };
  task = cronImpl.schedule(SCHEDULE, safeRun);
  logger.log('[news] Scheduler started (every 30 minutes)');
  if (config.fetchOnStart) safeRun();
  return true;
}

export function stopNewsScheduler() {
  task?.stop();
  task = null;
}
