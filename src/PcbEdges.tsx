import { useLayoutEffect, useRef, useState, useId } from "react";
import type { CSSProperties } from "react";
import { artwork, scopeArtwork } from "./pcb/artwork";
import { definitions, board } from "./pcb/model";
import type { ResolvedPlacement } from "./pcb/model";
import { mountingPointScale, rails } from "./pcb/layout";
import { routeRail } from "./pcb/routing";
import { componentGlow, conductorBand, glowPosition } from "./pcb/glow";
import { useScrollProgress } from "./pcb/useScrollProgress";
import { resolvePlacement } from "./pcb/placement";

export function PcbComponent({
  component,
  intensity = 0,
  glowY = 0,
  connectedPins = [],
}: {
  component: ResolvedPlacement;
  intensity?: number;
  glowY?: number;
  connectedPins?: string[];
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const definition = definitions[component.kind];
  if (!definition) return null;
  const band = conductorBand(component, glowY);
  const conductorStyles = Object.fromEntries(
    (definition.pairs ?? []).map((pair, index) => [
      `--pcb-conductor-${index}`,
      component.interaction?.effect === "conduct" &&
      pair.every((pin) => connectedPins.includes(pin))
        ? 1
        : 0,
    ]),
  );
  const labelPositions = {
    top: { x: definition.width / 2, y: -12, textAnchor: "middle", dominantBaseline: "auto" },
    bottom: {
      x: definition.width / 2,
      y: definition.height + 12,
      textAnchor: "middle",
      dominantBaseline: "hanging",
    },
    left: { x: -12, y: definition.height / 2, textAnchor: "end", dominantBaseline: "middle" },
    right: {
      x: definition.width + 12,
      y: definition.height / 2,
      textAnchor: "start",
      dominantBaseline: "middle",
    },
  } as const;
  return (
    <g
      transform={`translate(${component.x} ${component.y}) scale(${component.scale ?? 1})`}
      data-component={component.id}
      data-glow-intensity={intensity}
      style={
        {
          ...conductorStyles,
          "--pcb-band-y": `${band.y}px`,
          "--pcb-band-height": `${band.height}px`,
          "--pcb-activation": component.interaction?.effect === "illuminate" ? intensity : 0,
          "--pcb-press": component.interaction?.effect === "press" ? intensity : 0,
        } as CSSProperties
      }
    >
      {component.label && (
        <text className="pcb-label" {...labelPositions[component.labelPosition ?? "top"]}>
          {component.label}
        </text>
      )}
      <g
        className="pcb-component"
        dangerouslySetInnerHTML={{ __html: scopeArtwork(artwork[component.kind], `pcb-${id}`) }}
      />
    </g>
  );
}

export default function PcbEdges() {
  const container = useRef<HTMLDivElement>(null);
  const [railHeight, setRailHeight] = useState(board.height);
  const [topMountY, setTopMountY] = useState<number | null>(null);

  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const header = element.parentElement?.querySelector("header");
    const brand = header?.querySelector("a");
    const resize = () => {
      const width = element.querySelector("svg")?.getBoundingClientRect().width || board.width;
      setRailHeight(
        Math.max(board.height, (element.getBoundingClientRect().height * board.width) / width),
      );
      if (header && brand) {
        const headerBounds = header.getBoundingClientRect();
        const brandBounds = brand.getBoundingClientRect();
        const brandCenter = brandBounds.top - headerBounds.top + brandBounds.height / 2;
        const viewBoxScale = board.width / width;
        const mountHeight = definitions.mount.height * mountingPointScale;
        setTopMountY(brandCenter * viewBoxScale - mountHeight / 2);
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    if (header) observer.observe(header);
    window.addEventListener("resize", resize);
    resize();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  const progress = useScrollProgress();
  const glowY = glowPosition(progress, railHeight);
  const glowId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <div ref={container} className="pcb-edges" aria-hidden="true">
      {(["left", "right"] as const).map((side) => {
        const rail = {
          ...rails[side],
          components: rails[side].components.map((component) => {
            const resolved = resolvePlacement(component, railHeight);
            if (
              component.kind === "mount" &&
              typeof component.y !== "number" &&
              component.y.mode === "anchor" &&
              component.y.anchor === "top" &&
              topMountY !== null
            ) {
              return { ...resolved, y: topMountY };
            }
            return resolved;
          }),
        };
        const result = routeRail(rail, railHeight);
        if (import.meta.env.DEV && result.issues.length)
          console.warn(`[PCB ${side}]`, result.issues);
        return (
          <svg
            key={side}
            className={`pcb-rail pcb-rail-${side}`}
            style={{ height: "100%" }}
            viewBox={`0 0 ${board.width} ${railHeight}`}
            fill="none"
          >
            <defs>
              <linearGradient id={`${glowId}-${side}-fade`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="white" stopOpacity="0" />
                <stop offset=".35" stopColor="white" stopOpacity=".45" />
                <stop offset=".65" stopColor="white" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask
                id={`${glowId}-${side}-mask`}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={board.width}
                height={railHeight}
              >
                <rect
                  data-glow-position={glowY}
                  x="0"
                  y={glowY - 55}
                  width={board.width}
                  height="110"
                  fill={`url(#${glowId}-${side}-fade)`}
                />
              </mask>
            </defs>
            <g className="pcb-traces">
              {result.routes.map((route) => (
                <path key={route.id} data-connection={route.id} d={route.d} />
              ))}
            </g>
            <g className="pcb-glow" mask={`url(#${glowId}-${side}-mask)`}>
              <g className="pcb-glow-halo">
                {result.routes.map((route) => (
                  <path key={route.id} d={route.d} />
                ))}
              </g>
              <g className="pcb-glow-core">
                {result.routes.map((route) => (
                  <path key={route.id} d={route.d} />
                ))}
              </g>
            </g>
            {rail.components.map((component) => {
              const connectedPins = rail.connections
                .filter((connection) => result.routes.some((route) => route.id === connection.id))
                .flatMap((connection) => [connection.from, connection.to])
                .filter((endpoint) => endpoint.component === component.id)
                .map((endpoint) => endpoint.pin);
              return (
                <PcbComponent
                  key={component.id}
                  component={component}
                  glowY={glowY}
                  connectedPins={connectedPins}
                  intensity={componentGlow(component, glowY, connectedPins)}
                />
              );
            })}
          </svg>
        );
      })}
    </div>
  );
}
