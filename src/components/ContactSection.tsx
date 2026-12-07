import Reveal from "./Reveal";

export default function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-8 py-16 sm:py-40" aria-labelledby="contact-title">
      <Reveal delay={0.08}>
        <p className="mb-5 font-mono text-xs uppercase tracking-eyebrow text-accent">Get in touch</p>
      </Reveal>
      <Reveal delay={0.16}>
        <h2 id="contact-title" className="text-editorial tracking-heading">
          Let’s build
          <br />
          something that matters.
        </h2>
      </Reveal>
      <Reveal delay={0.24}>
        <p className="mt-6 max-w-copy leading-body text-muted">
          Have a project in mind? I’d love to hear about it.
        </p>
      </Reveal>
      <div className="mt-8 flex flex-col items-start gap-5" aria-label="Contact links">
        <Reveal delay={0.32}>
          <a
            className="break-all text-entry text-accent underline underline-offset-4 hover:text-ink"
            href="mailto:capobianco.ivan@gmail.com"
          >
            capobianco.ivan@gmail.com
          </a>
        </Reveal>
        <Reveal delay={0.4}>
          <div className="flex gap-6 text-sm text-muted">
            <a
              className="hover:text-ink"
              href="https://www.linkedin.com/in/ivan-capobianco/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <a
              className="hover:text-ink"
              href="https://www.github.com/Ivanf1"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
