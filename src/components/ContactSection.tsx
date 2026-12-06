export default function ContactSection() {
  return (
    <section id="contact" className="home-section" aria-labelledby="contact-title">
      <p className="section-eyebrow">Contact</p>
      <h2 id="contact-title">Let’s talk.</h2>
      <p className="section-description">
        If you want to talk about robotics, embedded systems, or a project, you can reach me here.
      </p>
      <div className="contact-links" aria-label="Contact links">
        <a className="text-link" href="mailto:capobianco.ivan@gmail.com">
          capobianco.ivan@gmail.com
        </a>
        <a
          className="text-link"
          href="https://www.linkedin.com/in/ivan-capobianco/"
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
        <a
          className="text-link"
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
