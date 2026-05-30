# Skip to Main Link — Design Spec

## Goal

Add a "Skip to main content" link for keyboard users, hidden off-screen by default and revealed on focus. Standard WCAG accessibility pattern.

## Component

A single `<a href="#main">` link placed before `<header>` in `Base.astro`, hidden off-screen by default.

### Markup

```html
<a href="#main" class="skip-link">Skip to content</a>
```

Placed immediately inside `<body>`, before `<header>`.

### Target

`<main id="main">` — the existing `<main>` element in `Base.astro` receives `id="main"`.

## Styling

- **Default (hidden):** `position: absolute; top: -100%; left: 0;` — off-screen above viewport
- **`:focus` state:** `position: fixed; top: 0; left: 0;` — snaps to top-left
- **Appearance when focused:** `bg-primary` background, `primary-foreground` text, consistent with `.btn` component (same font weight, padding, border-radius)
- **z-index:** high enough to sit above all page content

## Files Touched

1. `src/layouts/Base.astro` — add skip link and `id="main"` to `<main>`
2. `src/styles.css` — add `.skip-link` CSS

## WCAG Compliance

- Link is keyboard accessible (native `<a>`)
- Target is `id="main"` on a `<main>` landmark — valid WCAG target
- Visible only on focus — no UI clutter for mouse users
- High contrast when visible
