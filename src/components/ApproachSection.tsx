const steps = [
  ['Design the hardware', 'Start with the physical system: its components, connections, and constraints.'],
  ['Bring it to life', 'Write the embedded software that connects sensing, computation, and action.'],
  ['Make it work together', 'Integrate the hardware and software into a complete robot or connected system.'],
]

export default function ApproachSection() {
  return (
    <section className="scroll-mt-8 py-20 max-rail:py-14" aria-labelledby="approach-title">
      <p className="mb-5 text-xs tracking-eyebrow text-accent">How I work</p>
      <h2 id="approach-title" className="text-section tracking-heading">From parts to a working system.</h2>
      <p className="mt-6 max-w-copy leading-body text-muted">I’m a computer engineer working across hardware design, assembly, and software integration. The part that interests me is how they come together.</p>
      <div className="mt-11 grid gap-7">
        {steps.map(([title, description]) => <div key={title}><h3 className="mb-2 text-subheading">{title}</h3><p className="max-w-xl leading-body text-muted">{description}</p></div>)}
      </div>
    </section>
  )
}
