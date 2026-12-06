export type Point = { x: number; y: number };
export type Pin = Point & { direction: "up" | "down" | "left" | "right" };
export type Definition = {
  width: number;
  height: number;
  clearance: number;
  pins: Record<string, Pin>;
  pairs?: string[][];
};
import { ledDefinition } from "./components/led.ts";
import { resistorDefinition } from "./components/resistor.ts";
import { chipDefinition } from "./components/chip.ts";
import { switchDefinition } from "./components/switch.ts";
import { connectorDefinition } from "./components/connector.ts";
import { viaDefinition } from "./components/via.ts";
import { mountDefinition } from "./components/mount.ts";

export const definitions: Record<string, Definition> = {
  led: ledDefinition,
  resistor: resistorDefinition,
  chip: chipDefinition,
  switch: switchDefinition,
  connector: connectorDefinition,
  via: viaDefinition,
  mount: mountDefinition,
};
export type LabelPosition = "top" | "left" | "right" | "bottom";
export type VerticalPlacement =
  | { mode: "ratio"; value: number }
  | { mode: "anchor"; anchor: "top" | "center" | "bottom"; offset?: number };
export type GlowInteraction =
  | { trigger: "glow"; effect: "illuminate" | "press"; pin: string }
  | { trigger: "glow"; effect: "conduct" };
export type Placement = Omit<Point, "y"> & {
  id: string;
  kind: string;
  y: number | VerticalPlacement;
  scale?: number;
  label?: string;
  labelPosition?: LabelPosition;
  interaction?: GlowInteraction;
};
export type ResolvedPlacement = Omit<Placement, "y"> & { y: number };
export type Endpoint = { component: string; pin: string };
export type Connection = { id: string; from: Endpoint; to: Endpoint; lane?: number };
export type Rail = { components: Placement[]; connections: Connection[] };
export const board = { width: 120, height: 1080, escape: 12 };
