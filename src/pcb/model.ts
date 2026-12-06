export type Point = { x: number; y: number }
export type Pin = Point & { direction: 'up' | 'down' | 'left' | 'right' }
export type Definition = { width: number; height: number; clearance: number; pins: Record<string, Pin>; pairs?: string[][] }
export const definitions: Record<string, Definition> = {
  led: { width: 44, height: 80, clearance: 4, pins: { anode: { x: 12, y: 74, direction: 'down' }, cathode: { x: 32, y: 74, direction: 'down' } } },
  resistor: { width: 22, height: 60, clearance: 4, pins: { '1': { x: 11, y: 6, direction: 'up' }, '2': { x: 11, y: 54, direction: 'down' } } },
  chip: { width: 80, height: 112, clearance: 4, pins: Object.fromEntries([0, 1, 2, 3].flatMap(i => [[String(i + 1), { x: 3, y: 20 + i * 24, direction: 'left' }], [String(8 - i), { x: 77, y: 20 + i * 24, direction: 'right' }]])) },
  switch: { width: 76, height: 64, clearance: 4, pairs: [['A1', 'A2'], ['B1', 'B2']], pins: { A1: { x: 8, y: 12, direction: 'left' }, A2: { x: 8, y: 52, direction: 'left' }, B1: { x: 68, y: 12, direction: 'right' }, B2: { x: 68, y: 52, direction: 'right' } } },
  connector: { width: 60, height: 80, clearance: 4, pairs: [['1top', '1bottom'], ['2top', '2bottom']], pins: { '1top': { x: 18, y: 10, direction: 'up' }, '2top': { x: 42, y: 10, direction: 'up' }, '1bottom': { x: 18, y: 70, direction: 'down' }, '2bottom': { x: 42, y: 70, direction: 'down' } } },
  via: { width: 12, height: 12, clearance: 2, pins: { pad: { x: 6, y: 6, direction: 'down' } } },
  mount: { width: 22, height: 22, clearance: 4, pins: {} },
}
export type LabelPosition = 'top' | 'left' | 'right' | 'bottom'
export type VerticalPlacement =
  | { mode: 'ratio'; value: number }
  | { mode: 'anchor'; anchor: 'top' | 'center' | 'bottom'; offset?: number }
export type GlowInteraction = { trigger: 'glow'; effect: 'illuminate' | 'press'; pin: string } | { trigger: 'glow'; effect: 'conduct' }
export type Placement = Omit<Point, 'y'> & { id: string; kind: string; y: number | VerticalPlacement; scale?: number; label?: string; labelPosition?: LabelPosition; interaction?: GlowInteraction }
export type ResolvedPlacement = Omit<Placement, 'y'> & { y: number }
export type Endpoint = { component: string; pin: string }
export type Connection = { id: string; from: Endpoint; to: Endpoint; lane?: number }
export type Rail = { components: Placement[]; connections: Connection[] }
export const board = { width: 120, height: 1080, escape: 12 }
