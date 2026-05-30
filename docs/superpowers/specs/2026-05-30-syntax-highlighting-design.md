# Syntax Highlighting — Design Spec

## Goal

Add syntax highlighting for fenced code blocks in MDX tutorials, with a copy-to-clipboard button. Dual-theme light/dark mode using Shiki via Astro's built-in MDX integration.

## Syntax Highlighting

**Approach:** Shiki via `@astrojs/mdx` — Astro's built-in integration, no extra packages.

**Theme:** Dual-theme output. Shiki v1+ supports `github-light` + `github-dark` simultaneously via CSS custom properties on each token. Toggle between them with CSS using the existing `data-theme-mode` attribute on `<html>`.

**Configuration** (`astro.config.mjs`):
```js
markdown: {
  shikiConfig: {
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
  },
},
```

This outputs all tokens as CSS variables — e.g. `--shiki-light:#24292e; --shiki-dark:#e1e4e8;` — with the active theme controlled by a `.dark` class via CSS.

## Copy Button

**Component:** `src/components/CodeBlock.astro`

Astro's MDX renders fenced code blocks as `<pre>` elements. `CodeBlock` wraps the `<pre>` and adds a positioned copy button.

**MDX wiring:** Available globally in MDX files via `components` map on `<Content />` in the tutorial layout — same pattern as `CalloutBox`. No per-file imports needed.

**Copy behavior:**
- Uses native `navigator.clipboard.writeText()` — no clipboard library
- Icon swaps to checkmark for 2 seconds on success
- Button hidden until `<pre>` is hovered (CSS `:hover` + `opacity`)
- `aria-label="Copy code"` on button; `aria-live="polite"` on status region

**Markup:**
```astro
<div class="code-block-wrapper">
  <slot />
  <button class="copy-btn" aria-label="Copy code" data-code>
    <svg class="icon-copy">...</svg>
    <svg class="icon-check hidden">...</svg>
  </button>
</div>
```

## CSS

Dual-theme tokens are applied via CSS — when `html.dark` class is present, Shiki's `--shiki-dark` values apply.

```css
/* Code block wrapper */
.code-block-wrapper {
  position: relative;
}

.code-block-wrapper pre {
  padding: 1.25rem;
  border-radius: calc(var(--radius) * 2);
  overflow-x: auto;
  margin: 1em 0;
  font-size: 0.875em;
  line-height: 1.6;
}

/* Always show horizontal scrollbar on small screens so it's obvious */
@media (max-width: 640px) {
  .code-block-wrapper pre {
    overflow-x: scroll;
  }
}

/* Dual theme: light mode (default) */
.code-block-wrapper pre,
.code-block-wrapper pre span {
  color: var(--shiki-light);
  background-color: var(--shiki-light-bg);
}

/* Dual theme: dark mode */
html.dark .code-block-wrapper pre,
html.dark .code-block-wrapper pre span {
  color: var(--shiki-dark);
  background-color: var(--shiki-dark-bg);
}

/* Copy button */
.copy-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  padding: 0.375rem;
  background: hsl(var(--muted));
  border: 1px solid hsl(var(--border));
  border-radius: calc(var(--radius) * 0.5);
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s;
  color: hsl(var(--muted-foreground));
}

.code-block-wrapper:hover .copy-btn {
  opacity: 1;
}

.copy-btn:focus-visible {
  opacity: 1;
  outline: none;
  box-shadow: 0 0 0 2px hsl(var(--ring));
}

.copy-btn svg {
  width: 1rem;
  height: 1rem;
  display: block;
}

.icon-check { color: green; }
.hidden { display: none; }
```

## Files Touched

1. `astro.config.mjs` — Shiki dual-theme config
2. `src/components/CodeBlock.astro` — copy button wrapper component
3. `src/pages/guides/[group]/[series]/[lang]/[...page].astro` — wire `CodeBlock` globally via `components` prop on `<Content />`
4. `src/styles.css` — code block and copy button styles

## MDX Usage

Authors write standard fenced code blocks with no import:

````mdx
```javascript
const x = 1;
console.log(x);
```
````

The language is auto-detected by Shiki. `CodeBlock` is globally available — no per-file imports.
