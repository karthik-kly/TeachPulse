export const DEFAULT_CATEGORY = 'general technology';

// Order breaks ties. Extend the keyword lists to tune results.
const RULES = [
  ['cybersecurity', /\b(cyber\w*|security|hack(s|ed|er|ers|ing)?|malware|ransomware|phishing|vulnerabilit\w+|breach(es|ed)?|zero-day|spyware)\b/gi],
  ['ai & machine learning', /\b(ai|a\.i\.|artificial intelligence|machine learning|deep learning|llms?|openai|anthropic|chatgpt|claude|gemini|neural|chatbots?)\b/gi],
  ['cloud computing', /\b(cloud|aws|azure|kubernetes|serverless|saas|data ?cent(er|re)s?)\b/gi],
  ['web development', /\b(web dev\w*|javascript|typescript|css|html|react|frontend|front-end|web ?browsers?|node\.js|webassembly)\b/gi],
  ['programming', /\b(programming|programmers?|developers?|coding|python|rust|golang|java|compilers?|github|open[- ]source)\b/gi],
  ['startups', /\b(start-?ups?|founders?|venture|seed round|series [a-f]|raises|raised|funding|valuation)\b/gi],
  ['gadgets', /\b(gadgets?|iphones?|ipad|smartphones?|android phones?|laptops?|headphones|earbuds|smartwatch\w*|wearables?|cameras?|consoles?)\b/gi],
];

export const CATEGORIES = [...RULES.map(([name]) => name), DEFAULT_CATEGORY];

export function categorize(title = '', description = '') {
  let best = DEFAULT_CATEGORY;
  let bestScore = 0;
  for (const [name, pattern] of RULES) {
    const score = 3 * (title.match(pattern)?.length ?? 0) + (description.match(pattern)?.length ?? 0);
    if (score > bestScore) [best, bestScore] = [name, score];
  }
  return best;
}

export const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Accepts the stored name ("ai & machine learning") or its slug ("ai-machine-learning"). */
export function resolveCategory(input) {
  const slug = slugify(String(input));
  return CATEGORIES.find((name) => slugify(name) === slug) ?? null;
}
