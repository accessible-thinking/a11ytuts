# Testing Strategy — Design Spec

## Goal

Add a regression-safety-net test suite for the **page routing & generation** layer of the site. The suite verifies that `getStaticPaths` and the page frontmatter in `src/pages/guides/[group]/[series]/[lang]/[...page].astro` continue to produce the right URLs and page content. Real `src/content/` is not exercised; the suite is self-contained.

## Scope of v1

**In scope:** URLs + key content (titles, prev/next, hreflang alternates, draft exclusion, sort order, group listings).

**Out of scope (deferred):**

- Client-side behavior (theme toggle, copy button) — would need Playwright
- Visual / screenshot regression
- Accessibility checks (axe)
- Tests against real `src/content/`
- Unit-testing the routing logic directly (extracting from `[...page].astro`)

None of the deferred items are blocked by this design — they can be added later without rework.

## Approach

**Vitest** as the test runner, with **`astro build` invoked once in `globalSetup`**. Tests read the built HTML from `tests/dist/` and assert via **cheerio**.

To make Astro build against a fixture tree without a separate project, the content root in `src/content.config.ts` is read from an env var:

```ts
const CONTENT_BASE = process.env.A11YTUTS_CONTENT_DIR ?? './src/content';

const groups = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: `${CONTENT_BASE}/groups` }),
  ...
});
const tutorials = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: `${CONTENT_BASE}/guides` }),
  ...
});
```

The same env var is used in `[...page].astro`'s `getStaticPaths` and frontmatter to compute `guidesDir` and `seriesDir`, since those also call `fs.readdirSync` / `fs.readFileSync` directly on the content tree.

Real `npm run build` (no env var) keeps current behavior — uses `./src/content`. Test builds set `A11YTUTS_CONTENT_DIR=./tests/fixtures/content` and pass `--outDir tests/dist` so a developer's local `dist/` is untouched.

## File Layout

```
tests/
  fixtures/
    content/                         # self-contained content tree
      groups/                        # 2 fixture groups
      guides/                        # mirrors real structure
        <group>/<series>/index.json
        <group>/<series>/<lang>/index.mdx
        <group>/<series>/<lang>/<tutorial>.mdx
  setup.ts                           # vitest globalSetup — runs astro build
  routing.test.ts                    # the v1 test cases
vitest.config.ts                     # picks up tests/ + setup
```

No deep refactor of `[...page].astro` — its routing logic stays as-is. The only change is mechanical: the hardcoded `./src/content/guides` paths used in its `fs.*` calls become `path.join(CONTENT_BASE, 'guides', ...)` (or equivalent). Behavior is unchanged for the real build.

## Fixture Content Shape

A representative tree — small but exercising every routing case we care about:

```
tests/fixtures/content/
  groups/
    principles.mdx
    practices.mdx
  guides/
    principles/
      contrast/
        index.json
        en/
          index.mdx                # series index, English
          introduction.mdx         # pageNum: 1
          colour-and-meaning.mdx   # pageNum: 2
          draft-example.mdx        # pageNum: 3, isDraft: true
        es/
          index.mdx                # Spanish, for hreflang
      typography/                  # second series, same group
        index.json
        en/
          index.mdx
          contrast-basics.mdx      # pageNum: 1
    practices/
      focus-order/                 # series in a different group
        index.json
        en/
          index.mdx
          tabindex.mdx             # pageNum: 1
```

Why this shape: 2 groups, 3 series total (multi-series-per-group and multi-group both exercised), one series with a draft + an `es` translation + 3 pageNums, and a series with only 1 tutorial to test the "no prev / no next" edge case.

## Test Cases (v1)

1. **All expected routes exist** — For every non-draft fixture, the expected `tests/dist/guides/<group>/<series>/<lang>/index.html` and (where applicable) `tests/dist/guides/<group>/<series>/<lang>/<tutorial>/index.html` are present. **Drafts are published with a generated page** per the existing project design (the schema comment notes "draft tutorials get noindex but are published") — they are excluded from listings only, which is asserted by test 2.
2. **Drafts are excluded from listings** — `draft-example` does not appear anywhere on the contrast/en series index page.
3. **Sort order** — On the contrast/en series index, the visible tutorials appear in `pageNum` order (introduction, colour-and-meaning — draft omitted).
4. **Prev/next correctness** — `introduction` has no prev, next points to `colour-and-meaning`. `colour-and-meaning` prev points to `introduction`, has no next.
5. **Hreflang alternates** — Pages in the contrast series expose `<link rel="alternate" hreflang="en" href="/guides/principles/contrast/en/">` and `<link rel="alternate" hreflang="es" href="/guides/principles/contrast/es/">` (paths may include trailing slashes as Astro produces them; the test asserts on `hreflang` attribute and the language-bearing path segment, not on exact trailing-slash).
6. **Series index title** — The series index `<h1>` matches its `index.mdx` frontmatter `title`.
7. **Tutorial page title** — Each tutorial page `<h1>` matches its frontmatter `title`.
8. **Group page lists its series** — `/guides/principles/` lists both `contrast` and `typography` series in the order given by their `index.json` `order` field.

## Tooling & Scripts

`package.json` additions:

```
devDependencies:
  vitest
  cheerio
scripts:
  test        → vitest run
  test:watch  → vitest
```

No CI / Netlify changes for v1.

## Files Touched

1. `src/content.config.ts` — read content base from `process.env.A11YTUTS_CONTENT_DIR`
2. `src/pages/guides/[group]/[series]/[lang]/[...page].astro` — replace hardcoded `./src/content/guides` in `getStaticPaths` and frontmatter with the same env-var-derived path. Note: Astro hoists `getStaticPaths` to module scope while the page frontmatter lives inside the component callback, so `CONTENT_BASE` must be declared in **both** scopes.
3. `src/pages/guides/[group]/index.astro` — same env-var treatment
4. `src/pages/guides/index.astro` — same env-var treatment (this file is part of the routing layer too)
5. `package.json` — add `vitest`, `cheerio`, `test` and `test:watch` scripts
6. `tests/setup.ts` — new (vitest globalSetup; sets the env var, runs `astro build` to `tests/dist/`, fails the suite if build fails)
7. `tests/routing.test.ts` — new
8. `vitest.config.ts` — new
9. `tests/fixtures/content/**` — new (fixture tree)
10. `.gitignore` — ensure `tests/dist/` is ignored
