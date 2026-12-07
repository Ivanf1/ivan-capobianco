import { projects } from "../content/projects";
import Reveal from "./Reveal";
import { motion } from "motion/react";
import { useState } from "react";

export default function ProjectsSection() {
  const [activeProject, setActiveProject] = useState<string | null>(null);
  return (
    <section
      id="projects"
      className="scroll-mt-8 py-20 max-rail:py-14"
      aria-labelledby="projects-title"
    >
      <div className="mt-12">
        {projects.map((project, index) => (
          <Reveal key={project.slug}>
            <div
              onMouseEnter={() => project.previewImage && setActiveProject(project.slug)}
              onMouseLeave={() => setActiveProject(null)}
              onFocus={() => project.previewImage && setActiveProject(project.slug)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setActiveProject(null);
              }}
            >
              <a
                href={`/projects/${project.slug}`}
                className="group relative isolate grid overflow-hidden border-b border-border-strong py-12 transition-colors hover:border-accent motion-reduce:transition-none max-rail:py-10 lg:grid-cols-project-row lg:items-start"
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
                <p className="relative z-10 font-mono text-xs text-muted">
                  0{index + 1} / {project.category}
                </p>
                <div className="relative z-10">
                  <h3 className="text-subheading tracking-heading group-hover:text-accent sm:text-section">
                    {project.title}
                  </h3>
                  <p className="mt-4 max-w-copy leading-body text-muted">{project.summary}</p>
                </div>
                <span
                  className="relative z-10 text-2xl text-accent lg:justify-self-end"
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
