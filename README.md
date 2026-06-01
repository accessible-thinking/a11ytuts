# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm test`                | Run the test suite once (Vitest)                 |
| `npm run test:watch`      | Run the test suite in watch mode                 |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 🧪 Tests

The test suite is a regression-safety-net for the page routing and generation layer. It runs `astro build` against a self-contained fixture content tree, then asserts on the generated HTML with cheerio.

### Running

`npm test` runs the suite once. `npm run test:watch` re-runs on change.

The first run takes a few seconds (Astro has to build the site). Subsequent runs are fast because the build is incremental between tests in the same run.

### How it works

`tests/setup.ts` is registered as Vitest's `globalSetup`. Before any test runs it:

1. Sets `A11YTUTS_CONTENT_DIR=./tests/fixtures/content`, so Astro's content collections and the page routes' `fs.*` calls read from the fixture tree instead of `src/content/`.
2. Runs `npx astro build --outDir tests/dist`. The build output is written to `tests/dist/` (which is gitignored) so a developer's local `dist/` is untouched.

Tests then read HTML from `tests/dist/` and assert via cheerio. See `tests/routing.test.ts` for the shape of a test.

### Adding tests

1. **Add fixtures** under `tests/fixtures/content/`, mirroring the `src/content/` layout (`groups/`, `guides/<group>/<series>/<lang>/...`).
2. **Add a `*.test.ts` file** under `tests/`. Vitest picks up any file matching `tests/**/*.test.ts`.
3. Use the helpers in `routing.test.ts` as a starting point — `load` from cheerio, read built HTML from `tests/dist/`, assert.

If you need to add a new page route, fixture series, or language, extend the fixture tree and add corresponding assertions. The build runs against fixtures only, so real `src/content/` is never touched by tests.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
