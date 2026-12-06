export default function HeroSection() {
  return (
    <section className="home-intro" aria-labelledby="intro-title">
      <p className="mb-6 text-sm text-copper">Robotics · IoT · Embedded systems</p>
      <h1 id="intro-title" className="text-4xl leading-tight font-medium tracking-tight sm:text-6xl">
        Hi, I'm Ivan.
        <span className="mt-3 block">I build robots and connected systems.</span>
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
        From designing the hardware to writing the software that makes it work.
      </p>
      <a className="text-link mt-10 inline-block" href="#projects">
        Explore my work <span aria-hidden="true">↘</span>
      </a>
    </section>
  )
}
