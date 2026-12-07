import { useLayoutEffect, useRef } from "react";

export default function SiteHeader() {
  const header = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = header.current;
    if (!element) return;
    const measure = () => document.documentElement.style.setProperty("--site-header-height", `${element.getBoundingClientRect().height}px`);
    // Establish the hero height before the parent restores scroll on page mount.
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => { observer.disconnect(); document.documentElement.style.removeProperty("--site-header-height"); };
  }, []);
  return (
    <header ref={header} className="site-gutter flex items-center justify-between gap-6 border-b border-border py-6 max-rail:flex-wrap max-rail:gap-5 max-rail:py-6">
      <a className="text-brand font-semibold" href="/" aria-label="Ivan Capobianco — home">
        Ivan Capobianco
      </a>
      <nav
        className="flex gap-7 text-sm max-rail:ml-auto max-rail:flex-wrap max-rail:gap-x-5 max-rail:gap-y-3"
        aria-label="Main navigation"
      >
        <a href="/#projects">Projects</a>
        <a
          href="/resume"
          aria-current={window.location.pathname === "/resume" ? "page" : undefined}
        >
          Résumé
        </a>
        <a href="/#contact">Contact</a>
      </nav>
    </header>
  );
}
