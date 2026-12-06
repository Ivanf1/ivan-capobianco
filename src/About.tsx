import { about } from "./content/about";

export default function About() {
  const groups = [
    { title: "Education", entries: about.education },
    { title: "Work experience", entries: about.experience },
    { title: "Certifications", entries: about.certifications },
  ];
  return (
    <section id="about" className="home-section" aria-labelledby="about-title">
      <p className="section-eyebrow">About me</p>
      <h2 id="about-title">My background.</h2>
      <p className="section-description">{about.introduction}</p>
      <div className="background-list">
        {groups.map((group) => (
          <div className="background-group" key={group.title}>
            <h3>{group.title}</h3>
            {group.entries.length ? (
              <ul>
                {group.entries.map((entry) => (
                  <li key={`${entry.title}-${entry.organization}-${entry.period}`}>
                    <div className="background-entry">
                      <p className="background-period">{entry.period ?? ""}</p>
                      <div className="background-entry-content">
                        <h4>{entry.title}</h4>
                        <p className="background-organization">{entry.organization}</p>
                        {Array.isArray(entry.description) ? (
                          <ul className="background-description background-bullets">
                            {entry.description.map((item) => <li key={item}>{item}</li>)}
                          </ul>
                        ) : entry.description ? (
                          <p className="background-description">{entry.description}</p>
                        ) : null}
                        {entry.credentialUrl && (
                          <a className="text-link" href={entry.credentialUrl}>
                            View credential
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="background-pending">Details coming soon.</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
