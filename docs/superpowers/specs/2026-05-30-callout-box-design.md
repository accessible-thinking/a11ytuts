# Callout Box — Design Spec

## Goal

Add `<CalloutBox level="info|tip|warning|danger">` support to MDX tutorial files. Authors can drop callout boxes into any tutorial without imports. Full MDX content is supported inside callout boxes.

## Component API

```mdx
<CalloutBox level="info">
  This is an **info** callout with *full MDX* support.
</CalloutBox>

<CalloutBox level="tip">
  Useful tip content.
</CalloutBox>

<CalloutBox level="warning">
  Something to watch out for.
</CalloutBox>

<CalloutBox level="danger">
  Critical information.
</CalloutBox>
```

- `level` (required): `"info"` | `"tip"` | `"warning"` | `"danger"`
- Children: full MDX — bold, code, lists, nested code blocks all work
- No title prop — the level drives icon and label automatically
- **Validation**: if `level` is not one of the four valid values, the build throws an error — fail fast, never silently render invalid callout boxes

## Visual Design

| Level | Accent | Icon | Label |
|-------|--------|------|-------|
| `info` | Blue | info circle | Info |
| `tip` | Green | lightbulb | Tip |
| `warning` | Amber | triangle alert | Warning |
| `danger` | Red | octagon X | Danger |

Each callout: left border accent, inline icon, bold label, prose content.

Dark/light mode: all colors adapt via existing CSS variable system.

## Architecture

**Approach:** Astro `MDXProvider` — pass a `components` map to the `<Content />` component inside the tutorial page layout. This makes `CalloutBox` resolvable in MDX without per-file imports.

**Files touched:**

1. `src/components/CalloutBox.astro` — new component
2. `src/layouts/Base.astro` — pass `CalloutBox` via `components` prop on `<Content />`

**New dependency:** `lucide-astro`

## Component Structure

`CalloutBox.astro`:
- Props: `level: 'info' | 'tip' | 'warning' | 'danger'`
- Slot: default slot for MDX content
- Renders: `<div>` with border-left accent, lucide icon, bold label, and `<slot />`
- Styling: Tailwind CSS, uses existing design tokens

## Implementation Notes

- Icons from `lucide-astro`: `Info`, `Lightbulb`, `TriangleAlert`, `OctagonX`
- Icons use `stroke="currentColor"` and inherit parent text color — `dark:` variants apply automatically via Tailwind
- Tailwind v4 — use `@theme` CSS variables or arbitrary values for the accent colors
- The `components` prop on `<Content />` follows Astro's MDX provider pattern
- `level` validation: use a `switch` or `if/throw` in the Astro component script — Astro throws during build if the error is thrown in the component script during rendering
