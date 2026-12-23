import Article from '../models/Article.js';

/**
 * Inserts only new articles. $setOnInsert means existing documents are never modified,
 * and the unique originalUrl index protects against concurrent writers.
 */
export async function saveArticles(docs, { model = Article } = {}) {
  const unique = [...new Map(docs.map((d) => [d.originalUrl, d])).values()];
  if (!unique.length) return { inserted: 0, duplicates: docs.length };

  const ops = unique.map((doc) => ({
    updateOne: { filter: { originalUrl: doc.originalUrl }, update: { $setOnInsert: doc }, upsert: true },
  }));

  let inserted;
  try {
    const result = await model.bulkWrite(ops, { ordered: false });
    inserted = result.upsertedCount;
  } catch (err) {
    const writeErrors = [err.writeErrors ?? []].flat();
    const onlyDuplicates = writeErrors.length
      ? writeErrors.every((e) => (e.code ?? e.err?.code) === 11000)
      : err.code === 11000;
    if (!onlyDuplicates) throw err;
    inserted = err.result?.upsertedCount ?? 0;
  }
  return { inserted, duplicates: docs.length - inserted };
}
