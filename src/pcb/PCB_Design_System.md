# PCB design system

- `assets/*.svg`: independent, editable SVGs with local coordinates and explicit dimensions. Open these directly in a vector editor. Keep the viewBox and pin positions in sync with `model.ts` when editing geometry.
- `model.ts`: intrinsic size, footprint clearance, named pins, pin exit directions, and internally connected contact pairs. The chip is a generic eight-pin package; numbers do not imply a particular device pinout.
- `layout.ts`: component instances and explicit connections for each rail. Coordinates use a 120 × 1080 board. Add an instance with a unique ID, kind, x/y, optional scale and label. Set `labelPosition` to `top` (default), `left`, `right`, or `bottom`; the label follows the component footprint and scales with it. For example, `R1` uses `labelPosition: 'right'` to keep its label clear of the vertical lead trace. Placement is manual; labels are not included in routing obstacle checks. Add connections using `instance.pin` endpoints and a preferred horizontal lane coordinate.
- `routing.ts`: paths calculated from transformed pin positions. An optional lane creates an orthogonal route; aligned pins can connect directly. Moving/scaling an instance updates its connected traces. Unconnected artwork is allowed.
- `artwork.ts`: SVG imports and per-instance gradient ID scoping. Only trusted, bundled SVG strings are rendered inline. No user-provided SVG content.
- `../pcb-tokens.css`: shared visual tokens. SVG materials inherit these tokens, with fallbacks so each asset also works standalone.

Rail columns are controlled by the `--pcb-rail-column-width` token in `src/pcb-tokens.css`; changing that one value updates both left and right columns while preserving the rail's internal SVG coordinate system.

## Editing a layout

For example, move `D1` by changing its x/y in `layout.ts`. Its anode remains connected to `R1.1`. If their x coordinates differ, add a lane to that connection. Removing `D1` omits its attached routes and reports incomplete connection references in the development console. Remove those connection declarations as well when the deletion is intentional.

A new part needs an SVG, an import in `artwork.ts`, a definition in `model.ts`, and a placement. A duplicate instance of an existing kind only needs another placement. The renderer scopes SVG IDs so repeated instances cannot share gradients accidentally.

Both artwork and traces share the same rail viewBox and responsive scale. The rails scroll with the page; no animation or external dependencies are required.

## Routing limits

This is guided routing, not an electrical simulator or automatic PCB router. It checks other component footprints (including clearance), rail bounds, missing pins, and intersections with previously accepted routes. Invalid routes are omitted and reported in development. Choose another lane or move a component to resolve conflicts; the router does not invent vias or electrical connections. Endpoint component footprints are exempt to allow traces to reach their pads, so inspect entry paths when changing placements. Shared branches and automatic rerouting around obstacles are not implemented. Vias mark explicit implied inner-layer connections; cross-rail nets are not inferred.

Run `node --test src/pcb/routing.test.mjs` with the project's Node 24, and `npm run build` for TypeScript and production verification.

## Scroll glow

`glow.ts` maps document scroll progress to a soft 110-unit light band on each rail. The mask reveals bright copies of the generated routes, so moving or adding components requires no separate glow geometry. Colors live in `pcb-tokens.css`. `useScrollProgress.ts` schedules at most one update per animation frame in response to scroll or resize; it has no continuous animation loop. Stopping scroll leaves the highlight in place. Reduced-motion mode hides the moving overlay and stops scheduling updates. The current short placeholder page traverses the effect quickly; it will spread across the scroll range as page content grows.

Run all PCB checks with `node --test src/pcb/*.test.mjs`.

## Component interactions

Instances can opt in with `interaction: { trigger: 'glow', effect: 'illuminate', pin: 'anode' }`. D1 uses this configuration. The named pin must belong to a successfully routed connection; disconnected or invalid pins remain inactive. Brightness matches the trace mask at that pin, including the component's placement and scale. The effect represents scroll progress, not an electrical simulation.

The renderer exposes intensity through `--pcb-activation` (0–1). An SVG implements illumination with a `pcb-emission` group whose opacity uses this variable with a zero fallback. The LED is the first asset implementing this effect; other assets remain unchanged until their response artwork is added. Emission settles over 120 ms and then remains still. Reduced-motion mode hides emission along with the moving trace glow.

The pushbutton supports `interaction: { trigger: 'glow', effect: 'press', pin: 'B1' }`. Its actuator depresses with the glow intensity at B1 while the case, pins, and traces remain fixed. `--pcb-press` drives the actuator separately from illumination; scroll reversal releases it, and stopping scroll holds its position after the 120 ms transition. Reduced-motion mode leaves it released. There is no independent animation loop or simulated electrical switching.
