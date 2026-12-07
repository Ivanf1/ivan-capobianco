import { useCallback, useRef } from "react";
import useHistoryNavigation from "./useHistoryNavigation";
import { restoreNavigationScroll } from "./scroll";
import type { Navigation } from "./types";
import useLenis from "./useLenis";

export type { Navigation } from "./types";

export default function useNavigation() {
  const pending = useRef<Navigation | null>(null);
  const scroller = useLenis(pending);
  const { navigation, displayedPath } = useHistoryNavigation(scroller, pending);

  const pageMounted = useCallback(
    (incoming: Navigation) => {
      if (pending.current !== incoming) return;
      const lenis = scroller.current;
      lenis?.resize();
      lenis?.start();
      restoreNavigationScroll(incoming, lenis);
      displayedPath.current = incoming.path;
      pending.current = null;
      window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
    },
    [displayedPath, pending, scroller],
  );

  return { navigation, pageMounted };
}
