import { useCallback, useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import type { MutableRef, Navigation } from "./types";
import { readLocation } from "./types";

export default function useHistoryNavigation(
  scroller: MutableRef<Lenis | null>,
  pending: MutableRef<Navigation | null>,
) {
  const [navigation, setNavigation] = useState(readLocation);
  const displayedPath = useRef(navigation.path);

  const startNavigation = useCallback(
    (incoming: Navigation) => {
      scroller.current?.stop();
      pending.current = incoming;
      setNavigation(incoming);
    },
    [pending, scroller],
  );

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const rememberScroll = () => {
      if (!pending.current) {
        window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
      }
    };
    rememberScroll();

    const onPopState = (event: PopStateEvent) => {
      const incoming = readLocation();
      startNavigation({
        ...incoming,
        kind: "pop",
        scrollY: typeof event.state?.scrollY === "number" ? event.state.scrollY : 0,
        samePage: incoming.path === displayedPath.current,
      });
    };
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download"))
        return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || !["http:", "https:"].includes(url.protocol))
        return;
      event.preventDefault();

      rememberScroll();
      if (link.dataset.backTo && window.history.state?.fromPath === link.dataset.backTo) {
        window.history.back();
        return;
      }
      const href = url.pathname + url.search + url.hash;
      const path = url.pathname.replace(/\/+$/, "") || "/";
      const source = readLocation();
      if (href !== source.href)
        window.history.pushState({ scrollY: 0, fromPath: source.path }, "", href);
      startNavigation({
        href,
        path,
        hash: url.hash,
        kind: "push",
        scrollY: 0,
        samePage: path === displayedPath.current,
      });
    };

    window.addEventListener("popstate", onPopState);
    window.addEventListener("scroll", rememberScroll, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", rememberScroll);
      document.removeEventListener("click", onClick);
    };
  }, [displayedPath, pending, startNavigation]);

  return { navigation, displayedPath };
}
