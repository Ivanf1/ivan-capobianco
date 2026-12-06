# Tailwind design system

The Tailwind v4 theme in [index.css](./index.css) is the source of truth. Use named utilities instead of arbitrary values and inline calculations.

## Spacing and layout

Use Tailwind's 0.25rem spacing scale: `gap-2`, `p-4`, `mt-6`, `space-y-8`. Sections use `py-20 max-rail:py-14`; entry lists use `space-y-8`, bullets `space-y-2`. The old parallel space variables are removed.

The `rail` breakpoint is 47.5rem (760px). Below it, content is full width and rails are hidden. Desktop `rail:px-rail` reserves the columns without a JSX calculation. Its theme token references the column width in [pcb-tokens.css](./pcb-tokens.css). Use `max-w-5xl` for the center, `max-w-copy` and `max-w-detail` for text.

Two reusable Tailwind utilities cover site-specific geometry: `bg-board` for the gradient and `grid-cols-background` for the date/content grid. Mobile uses `grid-cols-1`.

## Colors

| Utilities | Role |
| --- | --- |
| `bg-surface`, `bg-surface-raised` | Graphite surfaces |
| `text-ink` | Primary text |
| `text-muted` | Secondary text |
| `text-accent`, `outline-accent` | Copper accents and focus |
| `border-border`, `border-border-strong` | Dividers |
| `bg-perforation` | Mouse-bite fill |

Define colors once in `@theme`, not as duplicate aliases. PCB material tokens remain separate for solder, metals, packages, and light.

## Typography

Use `font-sans` for UI and `font-mono` for technical labels. The 16px base and major-third heading hierarchy are exposed as:

| Utility | Size |
| --- | --- |
| `text-meta` | 13px |
| `text-sm`, `text-base` | 14px / 16px |
| `text-brand` | 15px |
| `text-entry` | 20px |
| `text-subheading` | 25px |
| `text-section` | Fluid 32–49px |
| `text-display` | Fluid 32–67px |

Heading tokens include line heights. Use `tracking-heading`, `tracking-eyebrow`, and `leading-body` for shared typography.

## CSS boundaries

Page components use Tailwind utilities. Base styles handle document defaults and keyboard focus. Remaining custom CSS handles SVG rendering, filters, masks, and variable-driven interaction transforms. Necessary PCB calculations stay in CSS, not JSX. Obsolete page selectors have been removed.
