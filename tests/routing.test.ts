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

  it('lists tutorials in pageNum order on the series index', () => {
    const $$ = $('guides/principles/contrast/en');
    const titles = $$('h2 a')
      .map((_, el) => $$(el).text().trim())
      .get();
    expect(titles).toEqual(['Introduction', 'Colour and Meaning']);
  });

  it('sets correct prev/next on the first and last visible tutorial', () => {
    const $$intro = $('guides/principles/contrast/en/introduction');
    const $$cm = $('guides/principles/contrast/en/colour-and-meaning');

    const introNext = $$intro('a:has(span[aria-label="go next"])').attr('href');
    expect(introNext).toMatch(/^\/guides\/principles\/contrast\/en\/colour-and-meaning\/?$/);
    expect($$intro('a:has(span[aria-label="go previous"])').length).toBe(0);

    const cmPrev = $$cm('a:has(span[aria-label="go previous"])').attr('href');
    expect(cmPrev).toMatch(/^\/guides\/principles\/contrast\/en\/introduction\/?$/);
    expect($$cm('a:has(span[aria-label="go next"])').length).toBe(0);
  });

  it('exposes hreflang alternates on multi-language series pages', () => {
    const $$ = $('guides/principles/contrast/en');
    const alts = $$('link[rel="alternate"]')
      .map((_, el) => ({
        lang: $$(el).attr('hreflang'),
        href: $$(el).attr('href') ?? '',
      }))
      .get();

    const enAlt = alts.find((a) => a.lang === 'en');
    const esAlt = alts.find((a) => a.lang === 'es');

    expect(enAlt, 'en hreflang missing').toBeDefined();
    expect(esAlt, 'es hreflang missing').toBeDefined();
    expect(enAlt!.href).toContain('/guides/principles/contrast/en');
    expect(esAlt!.href).toContain('/guides/principles/contrast/es');
  });

  it('renders the series index h1 from frontmatter', () => {
    const $$ = $('guides/principles/contrast/en');
    expect($$('h1').first().text().trim()).toBe('Colour Contrast');
  });

  it('renders a tutorial page h1 from frontmatter', () => {
    const $$ = $('guides/principles/contrast/en/introduction');
    expect($$('h1').first().text().trim()).toBe('Introduction');
  });

  it('lists a group\'s series in index.json order', () => {
    const $$ = $('guides/principles');
    const body = $$('body').text();
    expect(body).toContain('Colour Contrast');
    expect(body).toContain('Typography');

    const contrastIdx = body.indexOf('Colour Contrast');
    const typographyIdx = body.indexOf('Typography');
    expect(contrastIdx).toBeGreaterThan(-1);
    expect(typographyIdx).toBeGreaterThan(-1);
    expect(contrastIdx).toBeLessThan(typographyIdx);
  });
});
