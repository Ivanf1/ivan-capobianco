import { projects } from "../content/projects";

export default function ProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-8 py-20 max-rail:py-14" aria-labelledby="projects-title">
      <p className="mb-5 text-xs tracking-eyebrow text-accent">Projects</p>
      <h2 id="projects-title" className="text-section tracking-heading">A closer look at my work.</h2>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {projects.map(project => (
          <a key={project.slug} href={`/projects/${project.slug}`} className="group flex flex-col rounded-lg border border-border bg-surface-raised p-6 transition-colors hover:border-accent motion-reduce:transition-none">
            <p className="text-xs tracking-eyebrow text-muted">{project.category}</p>
            <h3 className="mt-5 text-subheading group-hover:text-accent">{project.title}</h3>
            <p className="mt-3 grow leading-body text-muted">{project.summary}</p>
            <span className="mt-8 text-sm text-accent">Explore project <span aria-hidden="true">↗</span></span>
          </a>
        ))}
      </div>
    </section>
  )
}
