# PCB component units

Each TypeScript file in this folder owns one reusable component definition: its physical size, pin names, pin positions, and interaction geometry. The matching editable SVG lives in [`../assets/`](../assets/) and is selected by the component kind in `artwork.ts`.

To add a component:

1. Add or edit its SVG in `src/pcb/assets/`.
2. Add a definition module here exporting a `*Definition` value.
3. Register that definition in `src/pcb/model.ts` and its artwork in `src/pcb/artwork.ts`.
4. Add placements and connections in `src/pcb/layout.ts`.
