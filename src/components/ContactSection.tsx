export default function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-8 py-20 max-rail:py-14"
      aria-labelledby="contact-title"
    >
      <p className="mb-5 text-xs tracking-eyebrow text-accent">Contact</p>
      <h2 id="contact-title" className="text-section tracking-heading">
        Let’s talk.
      </h2>
      <p className="mt-6 max-w-copy leading-body text-muted">
        If you want to talk about robotics, embedded systems, or a project, you can reach me here.
      </p>
      <div className="mt-8 flex flex-col md:flex-row gap-5" aria-label="Contact links">
        <a
          className="text-accent underline underline-offset-4 hover:text-ink"
          href="mailto:capobianco.ivan@gmail.com"
        >
          capobianco.ivan@gmail.com
        </a>
        <a
          className="text-accent underline underline-offset-4 hover:text-ink"
          href="https://www.linkedin.com/in/ivan-capobianco/"
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
        <a
          className="text-accent underline underline-offset-4 hover:text-ink"
          href="https://www.github.com/Ivanf1"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
