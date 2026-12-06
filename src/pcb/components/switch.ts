import type { Definition } from "../model.ts";
export const switchDefinition: Definition = {
  width: 76,
  height: 64,
  clearance: 4,
  pairs: [
    ["A1", "A2"],
    ["B1", "B2"],
  ],
  pins: {
    A1: { x: 8, y: 12, direction: "left" },
    A2: { x: 8, y: 52, direction: "left" },
    B1: { x: 68, y: 12, direction: "right" },
    B2: { x: 68, y: 52, direction: "right" },
  },
};
