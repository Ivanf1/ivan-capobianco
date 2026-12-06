export default function ProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-8 py-20 max-rail:py-14" aria-labelledby="projects-title">
      <p className="mb-5 text-xs tracking-eyebrow text-accent">Projects</p>
      <h2 id="projects-title" className="text-section tracking-heading">A closer look at my work.</h2>
      <p className="mt-6 max-w-copy leading-body text-muted">Projects I’ll be documenting here. Full case studies are taking shape.</p>
      <article className="border-b border-border py-9 last:border-b-0">
        <p className="mb-3 text-xs tracking-eyebrow text-accent">Master’s thesis · Robotics</p>
        <h3 className="mb-2 text-subheading">Multi-robot collaboration</h3>
        <p className="max-w-xl leading-body text-muted">Exploring collaboration and edge offloading in multi-robot systems.</p>
      </article>
    </section>
  )
}
