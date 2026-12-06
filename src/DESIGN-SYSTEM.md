# Design system

## Typography

The site uses a major-third type scale with a 1.25 ratio and a 16px base. This gives the page a measured editorial hierarchy without introducing a display font or additional dependency.

| Token      | Size | Use                                             |
| ---------- | ---: | ----------------------------------------------- |
| `--type-0` | 16px | body copy and default text                      |
| `--type-1` | 20px | navigation emphasis, entry titles, group titles |
| `--type-2` | 25px | approach and project titles                     |
| `--type-3` | 31px | reserved intermediate step                      |
| `--type-4` | 39px | reserved large step                             |
| `--type-5` | 49px | section headings                                |

The hero heading uses a responsive clamp from the scale into a larger 4.2rem display size. Section headings use the `--type-5` ceiling, while body descriptions remain muted with a 1.7 line height. On small screens the same relationships remain, with responsive clamps reducing only display headings.

## Spacing

Layout uses a 4px base unit. Prefer the CSS custom properties in `index.css` over one-off pixel values:

| Token        | Value | Typical use            |
| ------------ | ----: | ---------------------- |
| `--space-1`  |   4px | tiny offsets           |
| `--space-2`  |   8px | inline/detail spacing  |
| `--space-3`  |  12px | compact controls       |
| `--space-4`  |  16px | standard content gap   |
| `--space-5`  |  20px | labels and link groups |
| `--space-6`  |  24px | component padding      |
| `--space-7`  |  28px | grouped content        |
| `--space-8`  |  32px | section sub-spacing    |
| `--space-10` |  40px | list starts            |
| `--space-11` |  44px | larger list starts     |
| `--space-14` |  56px | mobile section rhythm  |
| `--space-20` |  80px | desktop section rhythm |
| `--space-28` | 112px | hero breathing room    |

Responsive layouts may reduce section rhythm at the mobile breakpoint, but should keep the same scale.

## Color

Use semantic tokens instead of raw colors in page components:

- `--color-surface`: primary graphite background
- `--color-surface-raised`: subtle raised/background gradient tone
- `--color-ink`: primary warm paper text
- `--color-ink-muted`: secondary text and metadata
- `--color-accent`: copper links, eyebrows, and interaction accents
- `--color-border`: low-contrast separators
- `--color-border-strong`: structural dividers inside content

PCB artwork has its own material tokens in `pcb-tokens.css`; those remain separate because they describe traces, solder, packages, and glow materials rather than page UI.
