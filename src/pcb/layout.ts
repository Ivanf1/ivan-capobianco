import { board } from "./model.ts";
import type { Connection, Placement, Rail } from "./model.ts";
import { mountDefinition } from "./components/mount.ts";

export const mountingPointScale = 1.4;

const mountingPoint = (id: string, anchor: "top" | "bottom", offset: number): Placement => ({
  id,
  kind: "mount",
  x: board.width / 2 - (mountDefinition.width * mountingPointScale) / 2,
  y: { mode: "anchor", anchor, offset },
  scale: mountingPointScale,
});

const viaRatio = (id: string, x: number, value: number): Placement => ({
  id,
  kind: "via",
  x: x - 6,
  y: { mode: "ratio", value },
});

const wire = (id: string, from: string, to: string, lane?: number): Connection => {
  const endpoint = (value: string) => {
    const [component, pin] = value.split(".");
    return { component, pin };
  };
  return { id, from: endpoint(from), to: endpoint(to), lane };
};

export const rails: Record<"left" | "right", Rail> = {
  left: {
    components: [
      mountingPoint("mount-left-top", "top", 23),
      {
        id: "D1",
        kind: "led",
        x: 38,
        y: 144,
        label: "D1",
        interaction: { trigger: "glow", effect: "illuminate", pin: "anode" },
      },
      { id: "R1", kind: "resistor", x: 39, y: 262, label: "R1", labelPosition: "right" },
      { id: "U1", kind: "chip", x: 20, y: 692, label: "U1" },
      mountingPoint("mount-left-bottom", "bottom", 23),
      viaRatio("input", 24, 0.06),
      viaRatio("supply", 35, 0.45),
      viaRatio("return", 72, 0.52),
      viaRatio("output", 78, 0.9),
      viaRatio("ground", 38, 0.96),
    ],
    connections: [
      wire("led-resistor", "D1.anode", "R1.1"),
      wire("resistor-supply", "R1.2", "supply.pad", 35),
      wire("led-return", "D1.cathode", "return.pad", 92),
      wire("chip-input", "input.pad", "U1.1", 10),
      wire("chip-output", "U1.7", "output.pad", 110),
      wire("chip-ground", "U1.4", "ground.pad", 10),
    ],
  },
  right: {
    components: [
      mountingPoint("mount-right-top", "top", 23),
      mountingPoint("mount-right-bottom", "bottom", 23),
      {
        id: "SW1",
        kind: "switch",
        x: 22,
        y: 408,
        label: "SW1",
        interaction: { trigger: "glow", effect: "press", pin: "B1" },
      },
      {
        id: "J1",
        kind: "connector",
        x: 30,
        y: 792,
        label: "J1",
        interaction: { trigger: "glow", effect: "conduct" },
      },
      viaRatio("supply", 83, 0.06),
      viaRatio("input", 36, 0.25),
      viaRatio("return", 45, 0.6),
      viaRatio("signal", 27, 0.65),
      viaRatio("end-1", 25, 0.96),
      viaRatio("end-2", 91, 0.97),
    ],
    connections: [
      wire("switch-supply", "supply.pad", "SW1.B1", 106),
      wire("switch-input", "input.pad", "SW1.A1", 12),
      wire("switch-return", "SW1.A2", "return.pad", 12),
      wire("switch-connector", "SW1.B2", "J1.2top", 106),
      wire("connector-signal", "signal.pad", "J1.1top", 48),
      wire("connector-return", "J1.1bottom", "end-1.pad", 25),
      wire("connector-end", "J1.2bottom", "end-2.pad", 91),
    ],
  },
};
