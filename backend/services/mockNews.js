// Fabricated sample data for local testing only. It does not come from any news provider.
const SAMPLES = [
  ['AI model helps developers review code', 'Invented example about machine learning.'],
  ['Security flaw patched in example router', 'Invented example about a vulnerability.'],
  ['Example startup raises seed round', 'Invented example about startup funding.'],
];

export const mockItems = () =>
  SAMPLES.map(([title, description], i) => ({
    title: `[MOCK] ${title}`,
    description,
    sourceName: 'MOCK DATA (not a real provider)',
    sourceType: 'api',
    originalUrl: `https://example.com/techpulse-mock/${i + 1}`,
    imageUrl: null,
    author: null,
    publishedAt: new Date(Date.UTC(2026, 0, i + 1)).toISOString(),
  }));
