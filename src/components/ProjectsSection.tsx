import { projects } from "../content/projects";
import Reveal from "./Reveal";
import { motion } from "motion/react";
import { useState } from "react";

export default function ProjectsSection() {
  const [activeProject, setActiveProject] = useState<string | null>(null);
  return (
    <section id="projects" className="scroll-mt-8 py-16 sm:py-40" aria-label="Selected projects">
      <div className="grid auto-rows-fr border-t border-border-strong">
        {projects.map((project) => (
          <Reveal key={project.slug} className="h-full">
            <div
              className="h-full"
              onMouseEnter={() => project.previewImage && setActiveProject(project.slug)}
              onMouseLeave={() => setActiveProject(null)}
              onFocus={() => project.previewImage && setActiveProject(project.slug)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setActiveProject(null);
              }}
            >
              <a
                href={`/projects/${project.slug}`}
                className="group relative isolate grid h-full content-center gap-5 overflow-hidden border-b border-border-strong py-10 transition-colors hover:border-accent motion-reduce:transition-none lg:grid-cols-project-row lg:items-start"
              >
                {project.previewImage && (
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      clipPath:
                        activeProject === project.slug
                          ? "inset(0% 0% 0% 0%)"
                          : "inset(0% 100% 0% 0%)",
                    }}
                    transition={{ duration: 0.86, ease: [0.44, 1.2, 0.44, 1.2] }}
                    className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-surface will-change-[clip-path]"
                  >
                    <img
                      src={project.previewImage}
                      alt=""
                      className="size-full object-cover opacity-35"
                    />
                    <span className="absolute inset-0 bg-linear-to-r from-surface/90 via-surface/60 to-surface/25" />
                  </motion.div>
                )}
                <Reveal delay={0.08} className="relative z-10">
                  <p className="font-mono text-xs text-muted">{project.category}</p>
                </Reveal>
                <div className="relative z-10">
                  <Reveal delay={0.16}>
                    <h3 className="text-subheading tracking-heading group-hover:text-accent sm:text-section">
                      {project.title}
                    </h3>
                  </Reveal>
                  <Reveal delay={0.24}>
                    <p className="mt-4 max-w-copy leading-body text-muted">{project.summary}</p>
                  </Reveal>
                </div>
                <span
                  className="relative z-10 text-2xl text-accent transition-transform duration-300 group-hover:translate-y-[-0.25em] group-hover:translate-x-[0.25em] motion-reduce:transform-none lg:mr-2 lg:justify-self-end"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
