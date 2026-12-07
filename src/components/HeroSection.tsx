import { Fragment } from "react";
import { motion, useReducedMotion } from "motion/react";

// Set this to a portrait asset URL when the photograph is ready.
const portrait: string | undefined = undefined;

export default function HeroSection() {
  const reducedMotion = useReducedMotion();
  const reveal = (delay: number) => ({
    initial: reducedMotion ? (false as const) : { y: 48, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: {
      duration: reducedMotion ? 0 : 0.9,
      delay: reducedMotion ? 0 : delay,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });
  let wordIndex = 0;

  return (
    <section
      className="relative grid min-h-hero items-center gap-8 overflow-hidden pb-28 pt-20 lg:grid-cols-hero lg:gap-0"
      aria-labelledby="intro-title"
    >
      <div className="relative z-10">
        <motion.p
          {...reveal(0.1)}
          className="mb-8 font-mono text-xs uppercase tracking-eyebrow text-muted"
        >
          Ivan Capobianco / Robotics & embedded systems
        </motion.p>
        <h1 id="intro-title" className="text-hero font-semibold tracking-heading">
          {["I build robots", "& connected", "systems."].map((line, index) => (
            <span key={line} className="block overflow-hidden pb-2">
              {line.split(" ").map((word, wordIndexInLine) => {
                const delay = 0.16 + wordIndex++ * 0.09;
                return (
                  <Fragment key={`${index}-${wordIndexInLine}`}>
                    <span className="inline-block overflow-hidden pb-1 align-bottom">
                      <motion.span
                        {...reveal(delay)}
                        className={index === 2 ? "inline-block text-accent" : "inline-block"}
                      >
                        {word}
                      </motion.span>
                    </span>
                    {" "}
                  </Fragment>
                );
              })}
            </span>
          ))}
        </h1>
        <motion.p {...reveal(0.85)} className="mt-6 max-w-sm text-lg leading-relaxed text-muted">
          From designing the hardware to writing the software that makes it work.
        </motion.p>
        <motion.div {...reveal(1)} className="mt-10">
          <a
            className="group inline-flex items-center gap-4 border-b border-accent pb-2 text-accent transition-colors hover:text-ink"
            href="#projects"
          >
            Explore my work{" "}
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-[0.25em] group-hover:translate-y-[0.25em] motion-reduce:transform-none"
            >
              ↘
            </span>
          </a>
        </motion.div>
      </div>
      {/* Keep the portrait area quiet until a real photo is supplied. No placeholder UI. */}
      <div
        className="hero-portrait pointer-events-none absolute inset-y-0 right-0 w-1/2 lg:relative lg:inset-auto lg:h-full lg:w-full"
        aria-hidden="true"
      >
        {portrait && (
          <img src={portrait} alt="" className="h-full w-full object-cover object-center" />
        )}
      </div>
    </section>
  );
}
