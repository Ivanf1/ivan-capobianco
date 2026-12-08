import { useEffect, useRef } from "react";
import Lenis from "lenis";
import type { MutableRef, Navigation } from "./types";
import "lenis/dist/lenis.css";

export default function useLenis(pending: MutableRef<Navigation | null>) {
  const scroller = useRef<Lenis | null>(null);

  useEffect(() => {
    // Opt in by primary input capability, not a layout breakpoint. Touch-first
    // phones/tablets stay native even in landscape or with a wide viewport.
    const eligibility = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const configure = () => {
      if (eligibility.matches === Boolean(scroller.current)) return;
      if (!eligibility.matches) {
        scroller.current?.destroy();
        scroller.current = null;
        return;
      }
      // Keep wheel scrolling under Lenis over the canvas too; OrbitControls zoom is disabled.
      scroller.current = new Lenis({
            autoRaf: true,
            lerp: 0.1,
            syncTouch: false,
            anchors: false,
          });
      if (pending.current) scroller.current?.stop();
    };
    configure();
    eligibility.addEventListener("change", configure);
    return () => {
      eligibility.removeEventListener("change", configure);
      scroller.current?.destroy();
      scroller.current = null;
    };
  }, [pending]);

  return scroller;
}
