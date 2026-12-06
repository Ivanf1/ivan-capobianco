# Portfolio type system

The site uses a major-third type scale with a 1.25 ratio and a 16px base. This gives the page a measured editorial hierarchy without introducing a display font or additional dependency.

| Token | Size | Use |
| --- | ---: | --- |
| `--type-0` | 16px | body copy and default text |
| `--type-1` | 20px | navigation emphasis, entry titles, group titles |
| `--type-2` | 25px | approach and project titles |
| `--type-3` | 31px | reserved intermediate step |
| `--type-4` | 39px | reserved large step |
| `--type-5` | 49px | section headings |

The hero heading uses a responsive clamp from the scale into a larger 4.2rem display size. Section headings use the `--type-5` ceiling, while body descriptions remain muted with a 1.7 line height. On small screens the same relationships remain, with responsive clamps reducing only display headings.
