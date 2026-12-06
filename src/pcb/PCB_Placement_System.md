# Responsive PCB placement

Components can use legacy numeric `y` values, normalized ratios, or page-edge anchors.

```ts
{ id: 'sensor', kind: 'mount', x: 23, y: { mode: 'ratio', value: 0.72 } }
{ id: 'bottom-mount', kind: 'mount', x: 23, y: { mode: 'anchor', anchor: 'bottom', offset: 32 } }
```

`ratio` is measured across the usable rail height, so `0` is near the top and `1` is near the bottom regardless of page length. `anchor: 'bottom'` is useful for termination hardware because it accounts for the component's own height and keeps the requested gap from the page edge. `top` and `center` are also available. Numeric coordinates remain supported for existing layouts and are scaled from the original 1080-unit design.

Horizontal `x` coordinates remain explicit because the rail is narrow and component alignment is usually a deliberate design decision. Connections and routing still resolve after placement, so traces follow components when the page height changes.
