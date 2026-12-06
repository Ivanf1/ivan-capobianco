import { definitions, board } from "./model.ts";
import type { Placement, ResolvedPlacement } from "./model.ts";

/** Resolve authored placement into the SVG coordinate system for the current page height. */
export function resolveY(component: Placement, railHeight: number) {
  const placement = component.y;
  if (typeof placement === "number") {
    return (placement * (railHeight - 112)) / (board.height - 112);
  }
  if (placement.mode === "ratio") {
    return Math.min(1, Math.max(0, placement.value)) * (railHeight - 112);
  }
  const height = (definitions[component.kind]?.height ?? 0) * (component.scale ?? 1);
  const offset = placement.offset ?? 24;
  if (placement.anchor === "bottom") return railHeight - offset - height;
  if (placement.anchor === "center") return (railHeight - height) / 2 + offset;
  return offset;
}

export function resolvePlacement(component: Placement, railHeight: number): ResolvedPlacement {
  return { ...component, y: resolveY(component, railHeight) };
}
