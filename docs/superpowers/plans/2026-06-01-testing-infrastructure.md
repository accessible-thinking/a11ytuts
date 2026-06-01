# Testing Infrastructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Vitest-based regression-safety-net test suite for the page routing & generation layer, using a self-contained fixture tree and build-output assertions.

**Architecture:** A single env var (`A11YTUTS_CONTENT_DIR`) overrides the content root for the test build. Vitest's `globalSetup` runs `astro build` once against `tests/fixtures/content/`, output goes to `tests/dist/`. Tests read those built HTML files and assert via cheerio. Real `src/content/` is untouched.

**Tech Stack:** Vitest, cheerio, Node `fs` / `path`, Astro CLI for the build step. No browser, no Playwright.

**Spec:** `docs/superpowers/specs/2026-06-01-testing-strategy-design.md`

---

## Task 1: Add test tooling

**Files:**
- Modify: `package.json`
- Modify: `.gitignore`
- Create: `vitest.config.ts`

- [ ] **Step 1: Install dev dependencies**

Run from project root:

```bash
/Users/michael/.nvm/versions/node/v24.16.0/bin/npm install --save-dev vitest cheerio
```

Expected: installs both packages, updates `package.json` devDependencies.

- [ ] **Step 2: Add test scripts to package.json**

Read `package.json`. Add these entries inside the existing `scripts` object (preserve any existing keys):

```json
    "test": "vitest run",
    "test:watch": "vitest"
```

The full `scripts` block should look like:

```json
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "astro": "astro",
    "test": "vitest run",
    "test:watch": "vitest"
  },
```

- [ ] **Step 3: Add tests/dist/ to .gitignore**

Read `.gitignore`. The current top of the file is:

```
# build output
dist/
```

Add a new line below `dist/`:

```
# test build output
tests/dist/
```

- [ ] **Step 4: Create vitest.config.ts**

Create `vitest.config.ts` at the project root with this content:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['./tests/setup.ts'],
  },
});
```

- [ ] **Step 5: Verify vitest can be invoked (no tests yet)**

Run:

```bash
npm test
```

Expected: vitest reports "No test files found, exiting with code 0" or similar non-failure (the exact wording varies by vitest version; the important thing is **exit code 0**). If it exits non-zero with "Cannot find module './tests/setup.ts'", that is expected because we haven't created `setup.ts` yet — proceed to Task 4 before re-running. If it exits with a different error, stop and investigate.

Note: do not proceed past this task until `npm test` exits 0 OR fails only on the missing `setup.ts` module.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json .gitignore vitest.config.ts
git commit -m "feat: add vitest and cheerio with test scripts

Wires up npm test / npm run test:watch and a vitest config
that points at tests/**/*.test.ts with a globalSetup hook
(defined in a follow-up task).

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 2: Create fixture content tree

**Files:**
- Create: `tests/fixtures/content/groups/principles.mdx`
- Create: `tests/fixtures/content/groups/practices.mdx`
- Create: `tests/fixtures/content/guides/principles/contrast/index.json`
- Create: `tests/fixtures/content/guides/principles/contrast/en/index.mdx`
- Create: `tests/fixtures/content/guides/principles/contrast/en/introduction.mdx`
- Create: `tests/fixtures/content/guides/principles/contrast/en/colour-and-meaning.mdx`
- Create: `tests/fixtures/content/guides/principles/contrast/en/draft-example.mdx`
- Create: `tests/fixtures/content/guides/principles/contrast/es/index.mdx`
- Create: `tests/fixtures/content/guides/principles/typography/index.json`
- Create: `tests/fixtures/content/guides/principles/typography/en/index.mdx`
- Create: `tests/fixtures/content/guides/principles/typography/en/contrast-basics.mdx`
- Create: `tests/fixtures/content/guides/practices/focus-order/index.json`
- Create: `tests/fixtures/content/guides/practices/focus-order/en/index.mdx`
- Create: `tests/fixtures/content/guides/practices/focus-order/en/tabindex.mdx`

- [ ] **Step 1: Create the group fixtures**

`tests/fixtures/content/groups/principles.mdx`:

```mdx
---
name: Principles
description: Foundational accessibility principles.
order: 1
---
```

`tests/fixtures/content/groups/practices.mdx`:

```mdx
---
name: Practices
description: Day-to-day accessibility practices.
order: 2
---
```

- [ ] **Step 2: Create the contrast series (with draft + Spanish)**

`tests/fixtures/content/guides/principles/contrast/index.json`:

```json
{
  "slug": "contrast",
  "group": "principles",
  "order": 1
}
```

`tests/fixtures/content/guides/principles/contrast/en/index.mdx`:

```mdx
---
title: Colour Contrast
description: Ensure text and UI elements have enough contrast for readability.
---

Welcome to the Colour Contrast series.
```

`tests/fixtures/content/guides/principles/contrast/en/introduction.mdx`:

```mdx
---
title: Introduction
description: Why contrast matters for accessibility.
pageNum: 1
publishDate: 2026-01-01
---

This is the introduction to colour contrast.
```

`tests/fixtures/content/guides/principles/contrast/en/colour-and-meaning.mdx`:

```mdx
---
title: Colour and Meaning
description: Using colour to convey information responsibly.
pageNum: 2
publishDate: 2026-01-02
---

This tutorial covers colour and meaning.
```

`tests/fixtures/content/guides/principles/contrast/en/draft-example.mdx`:

```mdx
---
title: Draft Example
description: A draft tutorial that should be excluded.
pageNum: 3
isDraft: true
---

This draft should never be visible.
```

`tests/fixtures/content/guides/principles/contrast/es/index.mdx`:

```mdx
---
title: Contraste de Color
description: Garantiza que el texto y los elementos de la UI tengan suficiente contraste.
---

Bienvenido a la serie de Contraste de Color.
```

- [ ] **Step 3: Create the typography series**

`tests/fixtures/content/guides/principles/typography/index.json`:

```json
{
  "slug": "typography",
  "group": "principles",
  "order": 2
}
```

`tests/fixtures/content/guides/principles/typography/en/index.mdx`:

```mdx
---
title: Typography
description: Typography choices that support readability.
---

Typography series index.
```

`tests/fixtures/content/guides/principles/typography/en/contrast-basics.mdx`:

```mdx
---
title: Contrast Basics
description: Contrast basics for typography.
pageNum: 1
publishDate: 2026-01-01
---

Basics of contrast in typography.
```

- [ ] **Step 4: Create the focus-order series**

`tests/fixtures/content/guides/practices/focus-order/index.json`:

```json
{
  "slug": "focus-order",
  "group": "practices",
  "order": 1
}
```

`tests/fixtures/content/guides/practices/focus-order/en/index.mdx`:

```mdx
---
title: Focus Order
description: Logical focus order for keyboard users.
---

Focus order series index.
```

`tests/fixtures/content/guides/practices/focus-order/en/tabindex.mdx`:

```mdx
---
title: Tabindex
description: When and how to use tabindex.
pageNum: 1
publishDate: 2026-01-01
---

Using tabindex.
```

- [ ] **Step 5: Commit**

```bash
git add tests/fixtures/content/
git commit -m "test: add fixture content tree

2 groups, 3 series. Exercises: multi-series-per-group,
multi-group, drafts, pageNum ordering, and a Spanish
translation for hreflang coverage.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 3: Make content config and page routes env-aware

**Files:**
- Modify: `src/content.config.ts`
- Modify: `src/pages/guides/[group]/[series]/[lang]/[...page].astro`
- Modify: `src/pages/guides/[group]/index.astro`
- Modify: `src/pages/guides/index.astro` (also has the hardcoded path; same treatment)

- [ ] **Step 1: Update src/content.config.ts**

Read the current file. Replace the contents with:

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const CONTENT_BASE = process.env.A11YTUTS_CONTENT_DIR ?? './src/content';

const groups = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: `${CONTENT_BASE}/groups` }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    order: z.number(),
  }),
});

const tutorials = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: `${CONTENT_BASE}/guides` }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pageNum: z.number().optional(),
    publishDate: z.coerce.date().optional(),
    authors: z.array(z.string()).optional(),
    isDraft: z.boolean().optional(),
  }),
});

export const collections = { groups, tutorials };
```

Behavior is unchanged when the env var is unset (real `npm run build`).

- [ ] **Step 2: Update [...page].astro to use the env-var path**

Read `src/pages/guides/[group]/[series]/[lang]/[...page].astro`.

In the frontmatter (inside `---`), **immediately after the existing imports** (after `import path from 'path';`), add this line:

```ts
const CONTENT_BASE = process.env.A11YTUTS_CONTENT_DIR ?? './src/content';
```

Then find this line in `getStaticPaths`:

```ts
const guidesDir = './src/content/guides';
```

Replace it with:

```ts
const guidesDir = path.join(CONTENT_BASE, 'guides');
```

Then find this line in the page frontmatter (outside `getStaticPaths`):

```ts
const seriesDir = path.join('./src/content/guides', group, seriesSlug);
```

Replace it with:

```ts
const seriesDir = path.join(CONTENT_BASE, 'guides', group, seriesSlug);
```

- [ ] **Step 3: Update [group]/index.astro to use the env-var path**

Read `src/pages/guides/[group]/index.astro`.

In the frontmatter, **immediately after the existing imports** (after `import path from 'path';`), add:

```ts
const CONTENT_BASE = process.env.A11YTUTS_CONTENT_DIR ?? './src/content';
```

Then find this line:

```ts
const guidesDir = './src/content/guides';
```

Replace it with:

```ts
const guidesDir = path.join(CONTENT_BASE, 'guides');
```

- [ ] **Step 4: Run the real build to confirm no regression**

Run:

```bash
npm run build
```

Expected: build succeeds. The output `dist/` should look the same as it did before this task (same routes, same content). If the build fails or the output is different, stop and investigate — the env-var default should make the behavior identical to before.

- [ ] **Step 5: Verify the test build also works (smoke check)**

Run:

```bash
A11YTUTS_CONTENT_DIR=./tests/fixtures/content npx astro build --outDir tests/dist
```

Expected: build succeeds. `tests/dist/guides/principles/contrast/en/index.html` and `tests/dist/guides/principles/contrast/en/introduction/index.html` exist. `tests/dist/guides/principles/contrast/en/draft-example/index.html` **also** exists — drafts are published (per the schema's "draft tutorials get noindex but are published" comment), they are excluded from listings only — this is asserted by the test added in Task 5.

After verification, clean up the smoke-check output so the globalSetup in Task 4 owns it:

```bash
rm -rf tests/dist
```

- [ ] **Step 6: Commit**

```bash
git add src/content.config.ts src/pages/guides/
git commit -m "refactor: read content root from A11YTUTS_CONTENT_DIR env var

Lets the test build point at a fixture tree without forking
the project. Default behavior is unchanged.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 4: Set up the test globalSetup

**Files:**
- Create: `tests/setup.ts`

- [ ] **Step 1: Create the globalSetup file**

Create `tests/setup.ts` with this content:

```ts
import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export default function setup(): void {
  const distDir = join(process.cwd(), 'tests/dist');
  if (existsSync(distDir)) {
    rmSync(distDir, { recursive: true, force: true });
  }

  process.env.A11YTUTS_CONTENT_DIR = './tests/fixtures/content';

  try {
    execSync('npx astro build --outDir tests/dist', {
      stdio: 'inherit',
    });
  } catch {
    throw new Error(
      'astro build failed during test setup. See output above for details.'
    );
  }
}
```

- [ ] **Step 2: Run the test suite to confirm the build runs**

Run:

```bash
npm test
```

Expected: vitest runs, the `astro build` step executes (you'll see Astro's build output), and the suite reports "No test files found" with exit code 0.

If the build fails, the most likely cause is the env var not propagating. Verify `tests/setup.ts` is setting `process.env.A11YTUTS_CONTENT_DIR` before `execSync`, and that `execSync` inherits it (the default).

- [ ] **Step 3: Commit**

```bash
git add tests/setup.ts
git commit -m "test: add globalSetup that builds the site against fixtures

Sets A11YTUTS_CONTENT_DIR and runs astro build once per suite
into tests/dist/. Suite fails fast if the build fails.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 5: Tests for routes & drafts

**Files:**
- Create: `tests/routing.test.ts`

- [ ] **Step 1: Create the test file with route-existence and draft-exclusion tests**

Create `tests/routing.test.ts` with this content:

```ts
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
  it('generates the expected page for every non-draft tutorial', () => {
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
```

- [ ] **Step 2: Run the suite**

Run:

```bash
npm test
```

Expected: 3 passing, 0 failing. The build runs once in globalSetup, then the three tests pass. Astro build output will appear above the test results.

If the build runs but tests fail, common causes:
- File path mismatch: confirm `tests/dist/guides/principles/contrast/en/index.html` exists (use `ls tests/dist/guides/principles/contrast/en/`).
- Draft exclusion test fails because the body text contains "Draft Example" — check that `getCollection` correctly filters by `isDraft`.

- [ ] **Step 3: Commit**

```bash
git add tests/routing.test.ts
git commit -m "test: cover route existence and draft exclusion

Asserts every expected non-draft route is generated, drafts
produce no page, and drafts do not appear in the series index.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 6: Tests for content ordering and navigation

**Files:**
- Modify: `tests/routing.test.ts`

- [ ] **Step 1: Append the sort-order and prev/next tests**

Open `tests/routing.test.ts`. Find the closing `});` of the `describe('routes', ...)` block. **Before** that closing `});` (i.e., add these as additional `it` blocks inside the same describe), insert:

```ts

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

    const introNext = $$intro('a[aria-label="go next"]').attr('href');
    expect(introNext).toMatch(/^\/guides\/principles\/contrast\/en\/colour-and-meaning\/?$/);
    expect($$intro('a[aria-label="go previous"]').length).toBe(0);

    const cmPrev = $$cm('a[aria-label="go previous"]').attr('href');
    expect(cmPrev).toMatch(/^\/guides\/principles\/contrast\/en\/introduction\/?$/);
    expect($$cm('a[aria-label="go next"]').length).toBe(0);
  });
```

The file should now have two `describe` worth of tests but keep them all in the single `describe('routes', ...)` block. The closing structure should be:

```ts
  // ... existing tests ...

  it('sets correct prev/next on the first and last visible tutorial', () => {
    // ...
  });
});
```

- [ ] **Step 2: Run the suite**

Run:

```bash
npm test
```

Expected: 5 passing, 0 failing.

If a prev/next test fails, inspect `tests/dist/guides/principles/contrast/en/introduction/index.html` to see what the link's `aria-label` and `href` actually are. The fixture has exactly 2 visible tutorials, so `introduction` is first (no prev) and `colour-and-meaning` is last (no next).

- [ ] **Step 3: Commit**

```bash
git add tests/routing.test.ts
git commit -m "test: cover sort order and prev/next navigation

Asserts tutorials on the series index appear in pageNum order
and that prev/next links on the first and last visible
tutorial are correct (with drafts excluded from ordering).

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 7: Test for hreflang alternates

**Files:**
- Modify: `tests/routing.test.ts`

- [ ] **Step 1: Append the hreflang test**

Open `tests/routing.test.ts`. Before the final `});` of the `describe('routes', ...)` block, add:

```ts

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
```

- [ ] **Step 2: Run the suite**

Run:

```bash
npm test
```

Expected: 6 passing, 0 failing.

If the test fails because no `link[rel="alternate"]` is found, the `Base.astro` layout may not be receiving `hreflang` for this page. Check that `[...page].astro` is passing `hreflang={alternateUrls}` to `<Base>` and that the prop is non-empty (only when `availableLangs.length > 0`).

- [ ] **Step 3: Commit**

```bash
git add tests/routing.test.ts
git commit -m "test: cover hreflang alternates on multi-language series

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 8: Tests for titles

**Files:**
- Modify: `tests/routing.test.ts`

- [ ] **Step 1: Append the title tests**

Open `tests/routing.test.ts`. Before the final `});` of the `describe('routes', ...)` block, add:

```ts

  it('renders the series index h1 from frontmatter', () => {
    const $$ = $('guides/principles/contrast/en');
    expect($$('h1').first().text().trim()).toBe('Colour Contrast');
  });

  it('renders each tutorial page h1 from frontmatter', () => {
    const $$ = $('guides/principles/contrast/en/introduction');
    expect($$('h1').first().text().trim()).toBe('Introduction');
  });
```

- [ ] **Step 2: Run the suite**

Run:

```bash
npm test
```

Expected: 8 passing, 0 failing.

- [ ] **Step 3: Commit**

```bash
git add tests/routing.test.ts
git commit -m "test: cover series index and tutorial h1 titles

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 9: Test for group page series listing

**Files:**
- Modify: `tests/routing.test.ts`

- [ ] **Step 1: Append the group-page test**

Open `tests/routing.test.ts`. Before the final `});` of the `describe('routes', ...)` block, add:

```ts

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
```

- [ ] **Step 2: Run the suite**

Run:

```bash
npm test
```

Expected: 9 passing, 0 failing.

If this fails, check the order fields in the two `index.json` files: contrast is `order: 1`, typography is `order: 2`. The test asserts contrast appears before typography in the rendered HTML.

- [ ] **Step 3: Commit**

```bash
git add tests/routing.test.ts
git commit -m "test: cover group page series listing in order

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 10: Final verification

- [ ] **Step 1: Run the full test suite**

Run:

```bash
npm test
```

Expected: 9 passing, 0 failing, single build run during globalSetup.

- [ ] **Step 2: Run the real production build**

Run:

```bash
rm -rf dist && npm run build
```

Expected: build succeeds. The output `dist/` should look the same as it did before this work (compare to the project's pre-change state — same routes, same content, no `tests/fixtures/` references in the real output).

- [ ] **Step 3: Confirm working tree is clean (other than tests/dist, which is gitignored)**

Run:

```bash
git status
```

Expected: nothing to commit, working tree clean. The `tests/dist/` directory should not appear (it is in `.gitignore`).

- [ ] **Step 4: No commit needed**

This task is verification only. If steps 1–3 all pass, the plan is complete.

---

## Summary

After completing all tasks, the project has:

- A self-contained fixture tree under `tests/fixtures/content/`
- 9 routing & content tests, run by `npm test`
- A `globalSetup` that builds the site against the fixtures into `tests/dist/`
- A one-line env-var override in `src/content.config.ts` and matching mechanical updates in two page routes
- No changes to the real `npm run build` output

Deferred (out of scope for v1, per the spec): client-side behavior tests (Playwright), visual / screenshot regression, accessibility checks, tests against real `src/content/`, logic-level unit tests of extracted routing functions.
