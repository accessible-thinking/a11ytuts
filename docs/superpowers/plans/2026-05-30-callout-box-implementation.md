# Callout Box Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `<CalloutBox level="info|tip|warning|danger">` support to MDX tutorial files, globally available without per-file imports.

**Architecture:** Create `CalloutBox.astro` component. Wire it into Astro's MDX rendering via the `components` prop on `<Content />` in the tutorial page layout. This makes `CalloutBox` available in any MDX file without an import statement. Icons from `lucide-astro`.

**Tech Stack:** Astro 6, `@astrojs/mdx`, Tailwind CSS v4, `lucide-astro`.

---

## Task 1: Install `lucide-astro`

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install the package**

Run: `npm install lucide-astro`
Expected: package added to `dependencies`, no errors

---

## Task 2: Create `CalloutBox.astro`

**Files:**
- Create: `src/components/CalloutBox.astro`

- [ ] **Step 1: Write the component**

```astro
---
import { Info, Lightbulb, TriangleAlert, OctagonX } from 'lucide-astro';

interface Props {
  level: 'info' | 'tip' | 'warning' | 'danger';
}

const { level } = Astro.props;

const config = {
  info:    { icon: Info,          label: 'Info',    borderClass: 'border-blue-500',   iconClass: 'text-blue-500'   },
  tip:     { icon: Lightbulb,     label: 'Tip',     borderClass: 'border-green-500',  iconClass: 'text-green-500'  },
  warning: { icon: TriangleAlert, label: 'Warning', borderClass: 'border-amber-500', iconClass: 'text-amber-500'  },
  danger:  { icon: OctagonX,      label: 'Danger',  borderClass: 'border-red-500',    iconClass: 'text-red-500'    },
} as const;

if (!config[level]) {
  throw new Error(`CalloutBox: invalid level "${level}". Must be one of: info, tip, warning, danger.`);
}

const { icon: Icon, label, borderClass, iconClass } = config[level];
---

<div class={`flex gap-3 border-l-4 ${borderClass} pl-4 py-3 bg-muted/30 dark:bg-muted/10 rounded-r-md`}>
  <span class={`shrink-0 mt-0.5 ${iconClass} dark:${iconClass.replace('text-', 'text-')}`} aria-hidden="true">
    <Icon size={20} stroke="currentColor" />
  </span>
  <div class="flex-1 min-w-0">
    <p class="font-semibold text-foreground mb-1">{label}</p>
    <div class="text-foreground/80">
      <slot />
    </div>
  </div>
</div>
```

Note: `dark:` variant for `iconClass` re-uses the same color class for dark mode (e.g. `dark:text-blue-400` — Tailwind matches `text-blue-500` to `dark:text-blue-400` via arbitrary-value if needed; adjust the class mapping to explicitly include `dark:` variants per level for best dark-mode aesthetics, e.g.:
```astro
const config = {
  info:    { icon: Info,          label: 'Info',    borderClass: 'border-blue-500 dark:border-blue-400',   iconClass: 'text-blue-500 dark:text-blue-400'   },
  tip:     { icon: Lightbulb,     label: 'Tip',     borderClass: 'border-green-500 dark:border-green-400',  iconClass: 'text-green-500 dark:text-green-400'  },
  warning: { icon: TriangleAlert, label: 'Warning', borderClass: 'border-amber-500 dark:border-amber-400', iconClass: 'text-amber-500 dark:text-amber-400'  },
  danger:  { icon: OctagonX,      label: 'Danger',  borderClass: 'border-red-500 dark:border-red-400',    iconClass: 'text-red-500 dark:text-red-400'    },
} as const;
```

- [ ] **Step 2: Run dev server to verify it renders**

Run: `npm run dev` (or `npm run build` if dev is slow)
Expected: build succeeds, no errors about `CalloutBox`

- [ ] **Step 3: Commit**

```bash
git add src/components/CalloutBox.astro package.json package-lock.json
git commit -m "feat: add CalloutBox component with lucide-astro icons

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Task 3: Wire `CalloutBox` into tutorial page MDX content

**Files:**
- Modify: `src/pages/guides/[group]/[series]/[lang]/[...page].astro`

The tutorial layout currently renders MDX content like:
```astro
<tutorialContent.Content />
<indexContent.Content />
```

To make `CalloutBox` available globally in MDX files, import it and pass it via the `components` prop.

- [ ] **Step 1: Add import and `components` prop**

In the frontmatter section (the `---` block at the top), add:
```astro
import CalloutBox from '../../../../../../components/CalloutBox.astro';
```

Update both content renders to pass the `components` prop. Find:
```astro
<tutorialContent.Content />
```
And:
```astro
<indexContent.Content />
```

Replace each with:
```astro
<tutorialContent.Content components={{ CalloutBox }} />
```
```astro
<indexContent.Content components={{ CalloutBox }} />
```

The exact lines to change are:
- Line ~261: `<tutorialContent.Content />` → `<tutorialContent.Content components={{ CalloutBox }} />`
- Line ~229: `<indexContent.Content />` → `<indexContent.Content components={{ CalloutBox }} />`

- [ ] **Step 2: Verify build succeeds**

Run: `npm run build`
Expected: build succeeds with no errors

- [ ] **Step 3: Commit**

```bash
git add src/pages/guides/\[group\]/\[series\]/\[lang\]/\[...page\].astro
git commit -m "feat: wire CalloutBox into MDX content components map

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

## Verification

After all tasks, to test the callout box works in a tutorial MDX file:

1. Add a callout to any tutorial (e.g. `src/content/guides/principles/colour-contrast/en/introduction.mdx`):
   ```mdx
   <CalloutBox level="info">
     This is an **info** callout with full MDX support including **bold** text.
   </CalloutBox>
   ```
2. Run `npm run build` — should succeed
3. Check the rendered page — should show a blue-bordered callout box with info icon and "Info" label

To test invalid level throws a build error:
1. Temporarily use `<CalloutBox level="foobar">` in a tutorial
2. Run `npm run build` — should throw: `CalloutBox: invalid level "foobar". Must be one of: info, tip, warning, danger.`
