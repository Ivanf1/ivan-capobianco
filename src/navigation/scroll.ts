import type Lenis from "lenis";
import type { Navigation } from "./types";


function hashTarget(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

function scrollTo(top: number, lenis: Lenis | null, smooth = false) {
  if (lenis) lenis.scrollTo(top, { immediate: !smooth, force: true });
  else window.scrollTo({ top, left: 0, behavior: smooth ? "smooth" : "instant" });
}

export function restoreNavigationScroll(incoming: Navigation, lenis: Lenis | null) {
  if (incoming.kind === "pop") {
    scrollTo(incoming.scrollY, lenis);
    return;
  }

  const target = hashTarget(incoming.hash);
  // Native anchor animation is independent of wheel smoothing/device type.
  const smooth = incoming.samePage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!target) {
    scrollTo(0, lenis, smooth);
    return;
  }

  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  scrollTo(target.getBoundingClientRect().top + window.scrollY - margin, lenis, smooth);
}
