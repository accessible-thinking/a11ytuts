import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'cheerio';

const DIST = join(process.cwd(), 'tests/dist');

const html = (rel: string): string => {
  const path = join(DIST, rel, 'index.html');
  if (!existsSync(path)) {
    throw new Error(`Expected built page at ${path}`);
  }
  return readFileSync(path, 'utf-8');
};

const $ = (rel: string) => load(html(rel));

describe('routes', () => {
  it('generates a page for every expected route (including drafts)', () => {
    const expected = [
      'guides/principles/contrast/en',
      'guides/principles/contrast/en/introduction',
      'guides/principles/contrast/en/colour-and-meaning',
      'guides/principles/contrast/en/draft-example',
      'guides/principles/contrast/es',
      'guides/principles/typography/en',
      'guides/principles/typography/en/contrast-basics',
      'guides/practices/focus-order/en',
      'guides/practices/focus-order/en/tabindex',
    ];
    for (const route of expected) {
      expect(existsSync(join(DIST, route, 'index.html')), `missing: ${route}`).toBe(true);
    }
  });

  it('excludes drafts from the series index listing', () => {
    const $$ = $('guides/principles/contrast/en');
    const body = $$('body').text();
    expect(body).not.toContain('Draft Example');
    expect(body).not.toContain('draft-example');
  });
});
