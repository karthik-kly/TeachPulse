import { describe, expect, it } from 'vitest';
import { categoryByValue } from '../utils/categories.js';
import { excerpt, formatDate, mergeSources, parsePage, safeUrl } from '../utils/format.js';
import { validatePassword } from '../utils/validation.js';

describe('utilities', () => {
  it('maps stored category names to slugs', () => {
    expect(categoryByValue('ai & machine learning').slug).toBe('ai-machine-learning');
    expect(categoryByValue('unknown').slug).toBe('general-technology');
  });
  it('rejects non-http links', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl(null)).toBeNull();
    expect(safeUrl('https://example.com/a')).toBe('https://example.com/a');
  });
  it('clamps excerpts, pages and dates', () => {
    expect(excerpt('word '.repeat(200), 50).length).toBeLessThanOrEqual(51);
    expect([parsePage('3'), parsePage('0'), parsePage('x'), parsePage('10001')]).toEqual([3, 1, 1, 1]);
    expect(formatDate(null)).toBe('Date not provided');
  });
  it('merges a source listed once per type', () => {
    const rows = [{ sourceName: 'TechCrunch', articleCount: 2 }, { sourceName: 'techcrunch', articleCount: 3 }];
    expect(mergeSources(rows)).toEqual([{ name: 'TechCrunch', count: 5 }]);
  });
  it('applies the backend password rules', () => {
    expect(validatePassword('passw0rd')).toBe('');
    expect(validatePassword('password')).not.toBe('');
    expect(validatePassword(`a1${'é'.repeat(36)}`)).toMatch(/too long/);
  });
});
