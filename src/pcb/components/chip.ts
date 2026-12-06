import type { Definition } from "../model.ts";
export const chipDefinition: Definition = {
  width: 80,
  height: 112,
  clearance: 4,
  pins: Object.fromEntries(
    [0, 1, 2, 3].flatMap((i) => [
      [String(i + 1), { x: 3, y: 20 + i * 24, direction: "left" }],
      [String(8 - i), { x: 77, y: 20 + i * 24, direction: "right" }],
    ]),
  ),
};
