import type { Project } from "../content/projects";

export default function ProjectPage({ project }: { project: Project }) {
  return (
    <article className="py-14 rail:py-20">
      <a href="/#projects" className="text-sm text-muted hover:text-ink">
        ← All projects
      </a>
      <header className="mt-10 border-b border-border pb-10">
        <p className="text-xs tracking-eyebrow text-accent">{project.category}</p>
        <h1 className="mt-5 text-section tracking-heading">{project.title}</h1>
        <p className="mt-6 max-w-copy text-lg leading-body text-muted">{project.summary}</p>
        <p className="mt-6 text-sm text-muted">{project.context}</p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Topics and technologies">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="rounded border border-border px-3 py-1 font-mono text-xs text-muted"
            >
              {technology}
            </li>
          ))}
        </ul>
      </header>
      <div className="max-w-detail space-y-10 py-10">
        {project.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-subheading">{section.title}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-4 leading-body text-muted">
                {text}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-4 list-disc space-y-3 pl-5 leading-body text-muted">
                {section.bullets.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
