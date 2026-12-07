import { useEffect, useRef } from "react";
import Lenis from "lenis";
import type { MutableRef, Navigation } from "./types";
import "lenis/dist/lenis.css";

export default function useLenis(pending: MutableRef<Navigation | null>) {
  const scroller = useRef<Lenis | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const configure = () => {
      scroller.current?.destroy();
      // Keep wheel scrolling under Lenis over the canvas too; OrbitControls zoom is disabled.
      scroller.current = preference.matches
        ? null
        : new Lenis({
            autoRaf: true,
            lerp: 0.1,
            syncTouch: false,
            anchors: false,
          });
      if (pending.current) scroller.current?.stop();
    };
    configure();
    preference.addEventListener("change", configure);
    return () => {
      preference.removeEventListener("change", configure);
      scroller.current?.destroy();
      scroller.current = null;
    };
  }, [pending]);

  return scroller;
}
