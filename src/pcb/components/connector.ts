import type { Definition } from "../model.ts";
export const connectorDefinition: Definition = {
  width: 60,
  height: 80,
  clearance: 4,
  pairs: [
    ["1top", "1bottom"],
    ["2top", "2bottom"],
  ],
  pins: {
    "1top": { x: 18, y: 10, direction: "up" },
    "2top": { x: 42, y: 10, direction: "up" },
    "1bottom": { x: 18, y: 70, direction: "down" },
    "2bottom": { x: 42, y: 70, direction: "down" },
  },
};
