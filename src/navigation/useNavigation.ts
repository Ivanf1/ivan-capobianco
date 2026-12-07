import { useCallback, useEffect, useRef, useState } from "react";

export type Navigation = {
  href: string;
  path: string;
  hash: string;
  kind: "initial" | "push" | "pop";
  scrollY: number;
  samePage: boolean;
};

function readLocation(): Navigation {
  const { pathname, search, hash } = window.location;
  return {
    href: pathname + search + hash,
    path: pathname.replace(/\/+$/, "") || "/",
    hash,
    kind: "initial",
    scrollY: window.scrollY,
    samePage: false,
  };
}

function hashTarget(hash: string) {
  try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
  catch { return null; }
}

export default function useNavigation() {
  const [navigation, setNavigation] = useState(readLocation);
  const pending = useRef<Navigation | null>(null);
  const displayedPath = useRef(navigation.path);

  // Called by the incoming page's layout effect, NOT when the URL first changes.
  // AnimatePresence keeps the outgoing page mounted throughout its exit animation.
  const pageMounted = useCallback((incoming: Navigation) => {
    if (pending.current !== incoming) return;
    if (incoming.kind === "pop") {
      window.scrollTo({ top: incoming.scrollY, left: 0, behavior: "instant" });
    } else {
      const target = hashTarget(incoming.hash);
      const smooth = incoming.samePage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (target) target.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
      else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    displayedPath.current = incoming.path;
    pending.current = null;
    window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
  }, []);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const rememberScroll = () => {
      // Do not write outgoing-page scroll events into the incoming history entry.
      if (!pending.current) {
        window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
      }
    };
    rememberScroll();

    const startNavigation = (incoming: Navigation) => {
      pending.current = incoming;
      setNavigation(incoming);
    };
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
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || !["http:", "https:"].includes(url.protocol)) return;
      event.preventDefault();

      // Snapshot the source entry synchronously at click time, before changing history.
      rememberScroll();
      // Return links go back to the actual history entry (and its saved position).
      // Direct visits/new tabs have no matching source entry, so use the href fallback.
      if (link.dataset.backTo && window.history.state?.fromPath === link.dataset.backTo) {
        window.history.back();
        return;
      }
      const href = url.pathname + url.search + url.hash;
      const path = url.pathname.replace(/\/+$/, "") || "/";
      const source = readLocation();
      if (href !== source.href) window.history.pushState({ scrollY: 0, fromPath: source.path }, "", href);
      startNavigation({ href, path, hash: url.hash, kind: "push", scrollY: 0, samePage: path === displayedPath.current });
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
  }, []);

  return { navigation, pageMounted };
}
