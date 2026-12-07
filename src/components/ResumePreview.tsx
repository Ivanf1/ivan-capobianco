import Reveal from "./Reveal";

export default function ResumePreview() {
  return (
    <section
      aria-labelledby="resume-preview-title"
      className="relative isolate py-16 text-ink sm:py-40"
    >
      <div
        aria-hidden="true"
        className="resume-wash pointer-events-none absolute inset-y-0 -inset-x-4 -z-10 rail:-inset-x-6"
      />
      <Reveal delay={0.08}>
        <p className="mb-5 font-mono text-xs uppercase tracking-eyebrow text-accent">
          Behind the work
        </p>
      </Reveal>
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-copy">
          <Reveal delay={0.16}>
            <h2 id="resume-preview-title" className="text-section font-medium tracking-heading">
              A little more about me.
            </h2>
          </Reveal>
          <Reveal delay={0.24}>
            <p className="mt-6 leading-body text-muted">
              Computer engineering, robotics, and connected systems. Explore my experience,
              education, and certifications.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.32} className="self-start lg:self-end">
          <a
            href="/resume"
            className="group flex shrink-0 items-center justify-between gap-10 self-start border-b border-accent pb-3 text-lg font-medium text-accent transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent motion-reduce:transition-none lg:self-end"
          >
            View my résumé{" "}
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-[0.25em] group-hover:translate-x-[0.25em] motion-reduce:transform-none"
            >
              ↗
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
