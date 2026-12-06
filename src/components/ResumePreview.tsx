export default function ResumePreview() {
  return (
    <section aria-labelledby="resume-preview-title" className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-copy">
        <h2 id="resume-preview-title" className="text-entry font-medium">A little more about me.</h2>
        <p className="mt-2 leading-body text-muted">Computer engineering, robotics, and connected systems. Explore my experience, education, and certifications.</p>
      </div>
      <a href="/resume" className="shrink-0 text-accent underline underline-offset-4 hover:text-ink">View my résumé <span aria-hidden="true">↗</span></a>
    </section>
  );
}
