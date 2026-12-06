const steps = [
  ['Design the hardware', 'Start with the physical system: its components, connections, and constraints.'],
  ['Bring it to life', 'Write the embedded software that connects sensing, computation, and action.'],
  ['Make it work together', 'Integrate the hardware and software into a complete robot or connected system.'],
]

export default function ApproachSection() {
  return (
    <section className="home-section" aria-labelledby="approach-title">
      <p className="section-eyebrow">How I work</p>
      <h2 id="approach-title">From parts to a working system.</h2>
      <p className="section-description">I’m a computer engineer working across hardware design, assembly, and software integration. The part that interests me is how they come together.</p>
      <div className="approach-list">
        {steps.map(([title, description]) => <div key={title}><h3>{title}</h3><p>{description}</p></div>)}
      </div>
    </section>
  )
}
