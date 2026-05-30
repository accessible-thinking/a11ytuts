# Syntax Highlighting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Shiki syntax highlighting with dual-theme light/dark support and a copy-to-clipboard button on all MDX code blocks.

**Architecture:** Configure Shiki dual-theme in `astro.config.mjs`. Create `CodeBlock.astro` wrapper component with copy button. Wire globally via `components` prop on MDX Content. Style with dual-theme CSS variables.

**Tech Stack:** Astro 6, `@astrojs/mdx` (Shiki built-in), `@lucide/astro` (for copy/checkmark icons), CSS custom properties.

---

## Task 1: Configure Shiki dual-theme in astro.config.mjs

**Files:**
- Modify: `astro.config.mjs`

- [ ] **Step 1: Add Shiki dual-theme config**

Read the current `astro.config.mjs`. Find the `markdown` property inside `defineConfig({})`. If no `markdown` key exists, add one. The full config should look like:

```js
// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://a11ytuts.netlify.app',
  integrations: [mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
});
```

Important: `defaultColor: false` is required for dual-theme mode — it tells Shiki to output both colors as CSS variables instead of choosing one.

- [ ] **Step 2: Run build to verify**

Run: `npm run build`
Expected: build succeeds

- [ ] **Step 3: Commit**

```bash
git add astro.config.mjs
git commit -m "feat: configure Shiki dual-theme (github-light + github-dark)

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 2: Create CodeBlock.astro with copy button

**Files:**
- Create: `src/components/CodeBlock.astro`

- [ ] **Step 1: Write the component**

Create the file with this content:

```astro
---
import { Copy, Check } from '@lucide/astro';
---

<div class="code-block-wrapper">
  <slot />
  <button class="copy-btn" aria-label="Copy code" data-copy-btn>
    <span class="icon-copy"><Copy size={14} /></span>
    <span class="icon-check hidden"><Check size={14} /></span>
  </button>
</div>

<script>
  document.querySelectorAll('[data-copy-btn]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const wrapper = btn.closest('.code-block-wrapper');
      const pre = wrapper?.querySelector('pre');
      if (!pre) return;
      const code = pre.innerText;
      try {
        await navigator.clipboard.writeText(code);
        btn.querySelector('.icon-copy')?.classList.add('hidden');
        btn.querySelector('.icon-check')?.classList.remove('hidden');
        setTimeout(() => {
          btn.querySelector('.icon-copy')?.classList.remove('hidden');
          btn.querySelector('.icon-check')?.classList.add('hidden');
        }, 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    });
  });
</script>
```

- [ ] **Step 2: Run build to verify**

Run: `npm run build`
Expected: build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/components/CodeBlock.astro
git commit -m "feat: add CodeBlock component with copy-to-clipboard button

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 3: Wire CodeBlock globally in MDX via components map

**Files:**
- Modify: `src/pages/guides/[group]/[series]/[lang]/[...page].astro`

- [ ] **Step 1: Add import and components prop**

In the frontmatter section (the `---` block), add:

```astro
import CodeBlock from '../../../../../../components/CodeBlock.astro';
```

Find the two places where `<Content />` is rendered:
- `<indexContent.Content components={{ CalloutBox }} />`
- `<tutorialContent.Content components={{ CalloutBox }} />`

Update each to include `CodeBlock`:

```astro
<indexContent.Content components={{ CalloutBox, pre: CodeBlock }} />
<tutorialContent.Content components={{ CalloutBox, pre: CodeBlock }} />
```

Note: the key is `pre: CodeBlock` — this overrides the `<pre>` element that Shiki generates for code blocks, wrapping it in the CodeBlock component.

- [ ] **Step 2: Run build to verify**

Run: `npm run build`
Expected: build succeeds, 10 pages

- [ ] **Step 3: Commit**

```bash
git add src/pages/guides/\[group\]/\[series\]/\[lang\]/\[...page\].astro
git commit -m "feat: wire CodeBlock globally for MDX pre elements

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 4: Add code block and copy button CSS

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Add code block CSS**

Add a new section "4. CODE BLOCKS" after the prose spacing section (which ends with the `.prose figcaption` rule). The section should be placed before "4. SHADCN/UI BUTTON STYLES" — but since section numbering is off from prior work, just add it after the prose section and before any existing code-block styles if they exist.

```css
/* ----------------------------------------------------------------
   4. CODE BLOCKS
   ---------------------------------------------------------------- */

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
  border: 1px solid hsl(var(--border));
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
  background-color: var(--shiki-light-bg, transparent);
}

/* Dual theme: dark mode */
html.dark .code-block-wrapper pre,
html.dark .code-block-wrapper pre span {
  color: var(--shiki-dark);
  background-color: var(--shiki-dark-bg, transparent);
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
  display: block;
}

.icon-check {
  color: hsl(142 76% 36%); /* green-600 */
}

.hidden {
  display: none;
}
```

- [ ] **Step 2: Run build to verify**

Run: `npm run build`
Expected: build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/styles.css
git commit -m "feat: add code block and copy button styles with dual-theme

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Verification

After all tasks:

1. Add a code block to any tutorial MDX file (e.g. `colour-and-meaning.mdx`):
   ````mdx
   ```javascript
   const greeting = 'hello world';
   console.log(greeting);
   ```
   ````
2. Run `npm run build` — should succeed
3. Open in browser — code block should show syntax highlighting with correct light/dark colors when toggling theme
4. Hover over code block — copy button should appear at top-right
5. Click copy button — code should copy to clipboard, icon should briefly change to checkmark
