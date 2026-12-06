import { about } from "../content/about";

export default function ResumePage() {
  const groups = [
    { title: "Work experience", entries: about.experience },
    { title: "Education", entries: about.education },
    { title: "Certifications", entries: about.certifications },
  ];
  return (
    <section id="about" className="scroll-mt-8 py-20 max-rail:py-14" aria-labelledby="about-title">
      <a href="/" className="mb-8 inline-block text-sm text-muted hover:text-ink">← Home</a>
      <p className="mb-5 text-xs tracking-eyebrow text-accent">Résumé</p>
      <h1 id="about-title" className="text-section tracking-heading">My background.</h1>
      <p className="mt-6 max-w-copy leading-body text-muted">{about.introduction}</p>
      <div className="mt-10">
        {groups.map((group) => (
          <div className="border-b border-border py-7 last:border-b-0" key={group.title}>
            <h3 className="mb-7 text-entry font-medium tracking-tight text-accent">{group.title}</h3>
            {group.entries.length ? (
              <ul className="space-y-8">
                {group.entries.map((entry) => (
                  <li key={`${entry.title}-${entry.organization}-${entry.period}`}>
                    <div className="grid grid-cols-background gap-6 max-rail:grid-cols-1 max-rail:gap-2">
                      <p className="pt-1 text-meta leading-normal text-muted">{entry.period ?? ""}</p>
                      <div className="border-l border-border-strong pl-6 max-rail:border-l-0 max-rail:pl-0">
                        <h4 className="mb-1.5 text-entry">{entry.title}</h4>
                        <p className="text-sm leading-relaxed text-ink">{entry.organization}</p>
                        {Array.isArray(entry.description) ? (
                          <ul className="mt-3.5 max-w-detail list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
                            {entry.description.map((item) => <li key={item}>{item}</li>)}
                          </ul>
                        ) : entry.description ? (
                          <p className="mt-3.5 max-w-detail text-sm leading-relaxed text-muted">{entry.description}</p>
                        ) : null}
                        {entry.credentialUrl && <a className="text-accent underline underline-offset-4 hover:text-ink" href={entry.credentialUrl}>View credential</a>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm">Details coming soon.</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
