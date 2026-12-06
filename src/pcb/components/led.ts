import type { Definition } from "../model.ts";
export const ledDefinition: Definition = {
  width: 44,
  height: 80,
  clearance: 4,
  pins: {
    anode: { x: 12, y: 74, direction: "down" },
    cathode: { x: 32, y: 74, direction: "down" },
  },
};
