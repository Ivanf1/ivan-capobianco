import { motion, useReducedMotion } from "motion/react";

// Set this to a portrait asset URL when the photograph is ready.
const portrait: string | undefined = undefined;

export default function HeroSection() {
  const reducedMotion = useReducedMotion();
  const reveal = (delay: number) => ({
    initial: reducedMotion ? false as const : { y: 48, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: reducedMotion ? 0 : 0.9, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="relative grid min-h-hero items-center gap-8 overflow-hidden pb-28 pt-20 lg:grid-cols-hero lg:gap-0" aria-labelledby="intro-title">
      <div className="relative z-10">
        <motion.p {...reveal(0.1)} className="mb-8 font-mono text-xs uppercase tracking-eyebrow text-muted">Ivan Capobianco / Robotics & embedded systems</motion.p>
        <h1 id="intro-title" className="text-hero font-semibold tracking-heading">
          {["I build robots", "& connected", "systems."].map((line, index) => (
            <span key={line} className="block overflow-hidden pb-2">
              <motion.span {...reveal(0.2 + index * 0.12)} className={index === 2 ? "block text-accent" : "block"}>{line}</motion.span>
            </span>
          ))}
        </h1>
        <motion.p {...reveal(0.65)} className="mt-6 max-w-sm text-lg leading-relaxed text-muted">
          From designing the hardware to writing the software that makes it work.
        </motion.p>
        <motion.div {...reveal(0.8)} className="mt-10">
          <a className="group inline-flex items-center gap-4 border-b border-accent pb-2 text-accent transition-colors hover:text-ink" href="#projects">
            Explore my work <span aria-hidden="true" className="transition-transform group-hover:translate-y-1 motion-reduce:transform-none">↘</span>
          </a>
        </motion.div>
      </div>
      {/* Keep the portrait area quiet until a real photo is supplied. No placeholder UI. */}
      <div className="hero-portrait pointer-events-none absolute inset-y-0 right-0 w-1/2 lg:relative lg:inset-auto lg:h-full lg:w-full" aria-hidden="true">
        {portrait && <img src={portrait} alt="" className="h-full w-full object-cover object-center" />}
      </div>
      <div className="absolute inset-x-0 bottom-6 flex items-end justify-between gap-6 border-t border-border pt-4 font-mono text-xs text-muted">
        <span>Hardware. Software.<br className="sm:hidden" /> Everything in between.</span>
        <a href="#projects" className="shrink-0 hover:text-accent">Scroll to explore ↓</a>
      </div>
    </section>
  );
}
