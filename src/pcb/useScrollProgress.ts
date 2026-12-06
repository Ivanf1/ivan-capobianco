import { useEffect, useState } from "react";
import { scrollProgress } from "./glow";

export function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!preference.matches)
        setProgress(
          scrollProgress(window.scrollY, document.documentElement.scrollHeight, window.innerHeight),
        );
    };
    const schedule = () => {
      if (!frame && !preference.matches) frame = requestAnimationFrame(update);
    };
    const onPreference = () => {
      if (preference.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", onPreference);
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", onPreference);
    };
  }, []);
  return progress;
}
