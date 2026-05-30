# Skip to Main Link Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Skip to main content" keyboard-accessible link, hidden off-screen and revealed on focus.

**Architecture:** Single `<a href="#main">` before `<header>`, targeting `<main id="main">`. CSS handles hide/show via focus state.

**Tech Stack:** Pure HTML + CSS, no JS, no dependencies.

---

## Task 1: Add skip link markup to Base.astro

**Files:**
- Modify: `src/layouts/Base.astro`

- [ ] **Step 1: Add skip link and `id="main"` to `<main>`**

Find the `<body>` tag in `Base.astro`. The current body is:

```html
<body class="min-h-screen flex flex-col">
  <header class="border-b border-border">
```

Add the skip link as the first child of `<body>`:

```html
<a href="#main" class="skip-link">Skip to content</a>
```

Then find the `<main>` tag and add `id="main"`:

```html
<main id="main" class="flex-1">
```

- [ ] **Step 2: Run build to verify**

Run: `npm run build`
Expected: build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/layouts/Base.astro
git commit -m "feat: add skip to main link markup

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 2: Add .skip-link styles to styles.css

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Add skip-link CSS**

Add a new section after the base styles, before the component styles. Add this after the `.text-muted-foreground` rule in `@layer base`:

```css
/* ----------------------------------------------------------------
   3. ACCESSIBILITY
   ---------------------------------------------------------------- */

.skip-link {
  position: absolute;
  top: -100%;
  left: 0;
  z-index: 9999;
  padding: 0.5rem 1rem;
  background-color: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  font-weight: 500;
  font-size: 0.875rem;
  text-decoration: none;
  border-radius: var(--radius);
  transition: top 0.1s ease-out;
}

.skip-link:focus {
  position: fixed;
  top: 0;
  left: 0;
  outline: none;
  box-shadow: 0 0 0 3px hsl(var(--ring) / 0.5);
}
```

- [ ] **Step 2: Run build to verify**

Run: `npm run build`
Expected: build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/styles.css
git commit -m "feat: add skip-link CSS with focus reveal

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Verification

1. Open the dev server: `npm run dev`
2. Press `Tab` before clicking anything — a "Skip to content" button should appear at the top-left
3. Click it — should jump to `<main>` content
4. Verify it is not visible before pressing Tab
