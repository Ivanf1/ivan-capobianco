import { board, definitions } from "./model.ts";
import type { Connection, Endpoint, Placement, Point, Rail, ResolvedPlacement } from "./model.ts";

export function resolvePin(components: ResolvedPlacement[], endpoint: Endpoint) {
  const component = components.find((c) => c.id === endpoint.component);
  const pin = component && definitions[component.kind]?.pins[endpoint.pin];
  if (!component || !pin)
    throw new Error(`Missing component or pin: ${endpoint.component}.${endpoint.pin}`);
  const scale = component.scale ?? 1;
  return {
    x: component.x + pin.x * scale,
    y: component.y + pin.y * scale,
    direction: pin.direction,
    escapeDistance: component.kind === "via" ? 0 : board.escape * scale,
  };
}

function escape(pin: ReturnType<typeof resolvePin>): Point {
  const distance = pin.escapeDistance;
  return {
    x: pin.x + (pin.direction === "left" ? -distance : pin.direction === "right" ? distance : 0),
    y: pin.y + (pin.direction === "up" ? -distance : pin.direction === "down" ? distance : 0),
  };
}

// Guided orthogonal paths: lanes are design decisions; endpoints always follow pins.
export function routeConnection(components: ResolvedPlacement[], connection: Connection): Point[] {
  const a = resolvePin(components, connection.from);
  const b = resolvePin(components, connection.to);
  if (connection.lane === undefined) {
    if (a.x !== b.x && a.y !== b.y) throw new Error("Unaligned pins require a routing lane");
    return [a, b];
  }
  const start = escape(a),
    end = escape(b);
  return [
    a,
    start,
    { x: connection.lane, y: start.y },
    { x: connection.lane, y: end.y },
    end,
    b,
  ].filter((p, i, all) => !i || p.x !== all[i - 1].x || p.y !== all[i - 1].y);
}

function intersects(a: Point, b: Point, c: Point, d: Point) {
  const overlap = (a: number, b: number, c: number, d: number) =>
    Math.max(Math.min(a, b), Math.min(c, d)) <= Math.min(Math.max(a, b), Math.max(c, d));
  return overlap(a.x, b.x, c.x, d.x) && overlap(a.y, b.y, c.y, d.y);
}

export function routeRail(
  rail: Omit<Rail, "components"> & { components: ResolvedPlacement[] },
  railHeight = board.height,
) {
  const routes: { id: string; points: Point[]; d: string }[] = [];
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const component of rail.components) {
    if (ids.has(component.id)) issues.push(`Duplicate component: ${component.id}`);
    ids.add(component.id);
    if (!definitions[component.kind]) issues.push(`Unknown component kind: ${component.kind}`);
  }
  if (issues.length) return { routes, issues };
  for (const connection of rail.connections) {
    try {
      const points = routeConnection(rail.components, connection);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i];
        if ([a, b].some((p) => p.x < 0 || p.x > board.width || p.y < 0 || p.y > railHeight))
          throw new Error("Route leaves the rail");
        for (const component of rail.components) {
          if ([connection.from.component, connection.to.component].includes(component.id)) continue;
          const def = definitions[component.kind],
            scale = component.scale ?? 1;
          const c = { x: component.x - def.clearance, y: component.y - def.clearance };
          const d = {
            x: component.x + def.width * scale + def.clearance,
            y: component.y + def.height * scale + def.clearance,
          };
          if (intersects(a, b, c, d))
            throw new Error(`Route blocked by ${component.id}; choose another lane or placement`);
        }
        for (const route of routes)
          for (let j = 1; j < route.points.length; j++) {
            if (intersects(a, b, route.points[j - 1], route.points[j]))
              throw new Error(
                `Route crosses ${route.id}; choose another lane or use explicit vias`,
              );
          }
      }
      routes.push({
        id: connection.id,
        points,
        d: points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" "),
      });
    } catch (error) {
      issues.push(`${connection.id}: ${(error as Error).message}`);
    }
  }
  return { routes, issues };
}
