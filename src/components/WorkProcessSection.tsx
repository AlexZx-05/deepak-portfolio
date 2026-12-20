import type { SiteContent, SkillContent } from "../lib/content";

export default function WorkProcessSection({ skills, about }: { skills: SkillContent[]; about: SiteContent["about"] }) {
  const highlightedPhrase = "that make software feel effortless.";
  const phraseStart = about.title.toLowerCase().lastIndexOf(highlightedPhrase);
  const title = phraseStart >= 0
    ? <>
        {about.title.slice(0, phraseStart)}
        <span className="work-process-heading-highlight">{about.title.slice(phraseStart)}</span>
      </>
    : about.title;

  return (
    <section className="section about-section work-process-section" id="about">
      <div className="container">
        <header className="work-process-heading">
          <p className="eyebrow">{about.eyebrow}</p>
          <h2>{title}</h2>
          <p>{about.copy}</p>
        </header>

        <ol className="work-process-grid" aria-label="Three-step development process">
          {about.steps.map((step, index) => (
            <li className="work-process-step" key={`${step.title}-${index}`} tabIndex={0}>
              <div className={`process-illustration process-illustration-${["discover", "design", "build"][index] || "build"}`}>
                <img src={step.image} alt={step.imageAlt} loading="lazy" decoding="async" />
              </div>
              <div className="work-process-step-meta">
                <span className="work-process-step-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="work-process-step-label">{["DISCOVER", "DESIGN", "BUILD"][index] || "BUILD"}</span>
              </div>
              <div className="work-process-step-heading">
                <h3>{step.title}</h3>
              </div>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>

        <div className="work-process-cta">
          <a className="btn btn-primary" href={about.ctaHref}>{about.ctaLabel} <span aria-hidden="true">↗</span></a>
        </div>

        {skills.length ? (
          <div className="work-process-skills" aria-label="Areas of expertise">
            <span>Also bringing</span>
            {skills.map((skill) => <span className="work-process-skill" key={skill.id}>{skill.name}</span>)}
          </div>
        ) : null}
      </div>
    </section>
  );
}
