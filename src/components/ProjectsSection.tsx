import { projects } from "../content/projects";
import Reveal from "./Reveal";

export default function ProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-8 py-20 max-rail:py-14" aria-labelledby="projects-title">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div><p className="mb-5 font-mono text-xs uppercase tracking-eyebrow text-accent">01 / Selected work</p>
        <h2 id="projects-title" className="text-editorial tracking-heading">Built to work.<br />Made to explore.</h2></div>
        <p className="max-w-xs text-sm leading-body text-muted">A selection of robots, connected devices, and the software behind them.</p>
      </Reveal>
      <Reveal className="mt-12">
        <a href="/projects/raspbot" aria-label="Explore Raspbot, interactive robot assembly" className="group relative block overflow-hidden border-y border-border">
          <img src="/models/raspbot-preview.png" alt="Raspbot chassis with LiDAR, camera mount, and electronics" loading="lazy" className="mx-auto aspect-video w-full max-w-5xl object-contain transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />
          <span className="absolute left-4 top-4 font-mono text-xs uppercase text-muted">Featured / Raspbot</span>
          <span className="absolute bottom-4 right-4 bg-surface px-4 py-2 text-sm text-accent">Explore in 3D ↗</span>
        </a>
      </Reveal>
      <div className="mt-6">
        {projects.map((project, index) => (
          <Reveal key={project.slug}>
          <a href={`/projects/${project.slug}`} className="group grid gap-5 border-b border-border-strong py-8 transition-colors hover:border-accent motion-reduce:transition-none lg:grid-cols-project-row lg:items-start">
            <p className="font-mono text-xs text-muted">0{index + 1} / {project.category}</p>
            <div><h3 className="text-subheading tracking-heading group-hover:text-accent sm:text-section">{project.title}</h3>
            <p className="mt-4 max-w-copy leading-body text-muted">{project.summary}</p></div>
            <span className="text-2xl text-accent lg:justify-self-end" aria-hidden="true">↗</span>
          </a></Reveal>
        ))}
      </div>
    </section>
  )
}
