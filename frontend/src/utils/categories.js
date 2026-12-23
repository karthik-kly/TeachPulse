// The backend has no categories endpoint. These mirror backend utils/categorize.js:
// `slug` is what the URL and API accept, `value` is what articles store.
export const CATEGORIES = [
  { slug: 'ai-machine-learning', value: 'ai & machine learning', label: 'AI/ML', color: '#4a2fbd' },
  { slug: 'programming', value: 'programming', label: 'Programming', color: '#0f6b5c' },
  { slug: 'web-development', value: 'web development', label: 'Web Development', color: '#1d5fa8' },
  { slug: 'cybersecurity', value: 'cybersecurity', label: 'Cybersecurity', color: '#9b1c31' },
  { slug: 'startups', value: 'startups', label: 'Startups', color: '#a04a0b' },
  { slug: 'gadgets', value: 'gadgets', label: 'Gadgets', color: '#8a2673' },
  { slug: 'cloud-computing', value: 'cloud computing', label: 'Cloud Computing', color: '#0b6584' },
  { slug: 'general-technology', value: 'general technology', label: 'General Technology', color: '#364152' },
];

const fallback = CATEGORIES[CATEGORIES.length - 1];
export const categoryBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug) ?? null;
export const categoryByValue = (value) => CATEGORIES.find((c) => c.value === value) ?? fallback;
