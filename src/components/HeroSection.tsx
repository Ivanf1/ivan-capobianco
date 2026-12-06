export default function HeroSection() {
  return (
    <section className="py-28 pb-36 max-rail:py-20" aria-labelledby="intro-title">
      <p className="mb-6 text-sm text-accent">Robotics · IoT · Embedded systems</p>
      <h1 id="intro-title" className="text-display font-medium tracking-tight">
        Hi, I'm Ivan.
        <span className="mt-3 block">I build robots and connected systems.</span>
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
        From designing the hardware to writing the software that makes it work.
      </p>
      <a className="mt-10 inline-block text-accent underline underline-offset-4 hover:text-ink" href="#projects">
        Explore my work <span aria-hidden="true">↘</span>
      </a>
    </section>
  )
}
