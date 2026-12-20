import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "../../../components/Navbar";
import { getPortfolioContent, getPortfolioProject } from "../../../lib/content";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ siteContent, socials }, project] = await Promise.all([
    getPortfolioContent(),
    getPortfolioProject(decodeURIComponent(id))
  ]);
  const labels = siteContent.projectDetail;

  if (!project) notFound();
  const isAIHiringProject = /AI.*Hiring|Hiring.*Platform|AI Hiring|hiring/i.test(`${id} ${project.title} ${project.description}`);
  const detailTitleParts = isAIHiringProject ? ["AI Hiring", "Platform"] : null;
  const detailLead = isAIHiringProject
    ? "An AI-driven platform that helps recruiters screen resumes, rank applicants, and manage hiring workflows while giving candidates feedback on how their resume matches a role."
    : project.description;

  return (
    <>
      <Navbar navigation={siteContent.navigation} sections={siteContent.sections} socials={socials} />
      <main className="project-detail-page">
        <section className="project-detail-hero">
          <div className="container">
            <div className="project-detail-topline">
              <Link href="/projects" className="back-link">← {labels.backLabel}</Link>
              {project.featured ? (
                <div className="project-detail-badges">
                  <span className="project-pin"><span aria-hidden="true">⌖</span>{labels.pinnedLabel}</span>
                  <span className="case-study-label">{labels.caseStudyLabel}</span>
                </div>
              ) : null}
            </div>
            <div className="project-detail-hero-grid">
              <div className="project-detail-info">
                {!project.featured ? <p className="case-study-label">{labels.caseStudyLabel}</p> : null}
                {detailTitleParts ? (
                  <h1 className="project-detail-title"><span>{detailTitleParts[0]}</span><strong>{detailTitleParts[1]}</strong></h1>
                ) : (
                  <h1 className="project-detail-title"><span>{project.title}</span></h1>
                )}
                <p className="project-detail-lead">{detailLead}</p>
                <div className="project-detail-actions">
                  {project.githubUrl ? (
                    <a className="btn btn-primary" href={project.githubUrl} target="_blank" rel="noreferrer">
                      <CodeIcon />
                      <span>{labels.sourceLabel}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {project.liveUrl ? (
                    <a className="btn btn-secondary" href={project.liveUrl} target="_blank" rel="noreferrer">
                      <ExternalIcon />
                      <span>{labels.liveLabel}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {project.docsUrl ? <a className="btn btn-secondary" href={project.docsUrl} target="_blank" rel="noreferrer">{labels.docsLabel} ↗</a> : null}
                </div>
                {isAIHiringProject ? (
                  <div className="project-detail-highlights" aria-label="Project highlights">
                    <div><span><BoltIcon /></span><strong>Faster Screening</strong></div>
                    <div><span><UsersIcon /></span><strong>Smarter Ranking</strong></div>
                    <div><span><LayersIcon /></span><strong>Streamlined Hiring</strong></div>
                  </div>
                ) : null}
              </div>
              {isAIHiringProject ? (
                <HiringDashboardMockup />
              ) : project.image ? (
                <img className="project-detail-image" src={project.image} alt={`${project.title} preview`} />
              ) : (
                <div className={`project-detail-art ${project.visualClass}`} aria-hidden="true"><span /><span /><span /></div>
              )}
            </div>
          </div>
        </section>

        {isAIHiringProject ? (
          <HiringOverview />
        ) : (
          <section className="section project-story">
            <div className="container project-story-grid">
              <aside className="project-story-meta"><p>{labels.snapshotLabel}</p><div>{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></aside>
              <div className="project-story-content">
                {project.overview ? <article><p className="eyebrow">{labels.overviewLabel}</p><h2>{labels.overviewTitle}</h2><p>{project.overview}</p></article> : null}
                {project.why ? <article><p className="eyebrow">{labels.reasonLabel}</p><h2>{labels.reasonTitle}</h2><p>{project.why}</p></article> : null}
                {project.problem ? <article><p className="eyebrow">{labels.challengeLabel}</p><h2>{labels.challengeTitle}</h2><p>{project.problem}</p></article> : null}
                {project.solution ? <article><p className="eyebrow">{labels.approachLabel}</p><h2>{labels.approachTitle}</h2><p>{project.solution}</p></article> : null}
                {project.features.length ? <article><p className="eyebrow">{labels.capabilitiesLabel}</p><h2>{labels.capabilitiesTitle}</h2><ul className="project-feature-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></article> : null}
                {project.impact ? <article><p className="eyebrow">{labels.resultLabel}</p><h2>{labels.resultTitle}</h2><p>{project.impact}</p></article> : null}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function CodeIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M14 4l-4 16" /></svg>;
}

function ExternalIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;
}

function BoltIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4.5 13H11l-1 9 9-12h-6l0-8Z" /></svg>;
}

function UsersIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6M17 13a5 5 0 0 1 4 5v2" /></svg>;
}

function LayersIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
}

function HiringOverview() {
  const techStack = [
    ["TypeScript", "TS", "blue"],
    ["Next.js", "N", "black"],
    ["React", "⚛", "cyan"],
    ["PDF.js", "PDF", "red"],
    ["AWS Lambda", "λ", "orange"],
    ["API Gateway", "API", "orange"],
    ["Amazon Cognito", "C", "purple"],
    ["Amazon S3", "S3", "red"],
    ["DynamoDB", "DB", "blue"],
    ["Terraform", "T", "purple"],
    ["OpenAI", "◎", "dark"],
    ["Groq", "∞", "pink"]
  ] as const;

  return (
    <section className="section hiring-overview" aria-label="AI Hiring Platform project overview">
      <div className="container hiring-overview-grid">
        <aside className="project-snapshot" aria-labelledby="project-snapshot-title">
          <div className="project-snapshot-header">
            <span className="project-snapshot-icon" aria-hidden="true"><CubeIcon /></span>
            <div>
              <h2 id="project-snapshot-title">Project Snapshot</h2>
              <p>A quick look at the tech and tools behind the project.</p>
            </div>
          </div>
          <div className="project-snapshot-divider" />
          <h3><CodeIcon /><span>Tech Stack</span></h3>
          <ul className="project-tech-badges">
            {techStack.map(([label, mark, tone]) => (
              <li className={`tech-${tone}`} key={label}>
                <span className="tech-mark" aria-hidden="true">{mark}</span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="hiring-overview-content">
          <article>
            <p className="hiring-overview-label"><span />OVERVIEW</p>
            <h2>What I built</h2>
            <p className="hiring-overview-copy">
              Recruiters can create and publish jobs, candidates can apply with PDF resumes and screening answers, and AI generates structured advisory reports containing match scores, strengths, gaps and supporting evidence. Recruiters can review ranked applicants and make final hiring decisions.
            </p>
            <div className="hiring-feature-highlights" aria-label="Platform features">
              <div><span><BriefcaseIcon /></span><strong>Create &amp; publish jobs</strong></div>
              <div><span><SparkIcon /></span><strong>AI-powered resume analysis</strong></div>
              <div><span><ChartIcon /></span><strong>Rank, review &amp; manage applicants</strong></div>
            </div>
          </article>

          <article className="hiring-reason">
            <p className="hiring-overview-label"><span />THE REASON</p>
            <h2>Why this project</h2>
            <p className="hiring-overview-copy">
              It was built to make resume review clearer for recruiters and candidates: candidates receive an explanation of how their resume aligns with a role, while recruiters get a consistent way to review and rank applicants. AI provides supporting evidence, while people remain responsible for the final hiring decision.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

function CubeIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 4.5v9L12 20l-8-4.5v-9L12 2Z" /><path d="m4 6.5 8 4.5 8-4.5M12 11v9" /></svg>;
}

function SparkIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 1.7 5.3L19 9l-5.3 1.7L12 16l-1.7-5.3L5 9l5.3-1.7L12 2ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></svg>;
}

function HiringDashboardMockup() {
  const matches = [
    { name: "Candidate 1", value: 96, width: "96%" },
    { name: "Candidate 2", value: 89, width: "89%" },
    { name: "Candidate 3", value: 78, width: "78%" }
  ];

  return (
    <div className="hiring-dashboard-frame" aria-label="Illustrative AI Hiring dashboard preview" role="img">
      <div className="hiring-dashboard-window">
        <div className="hiring-window-dots" aria-hidden="true"><span /><span /><span /></div>
        <aside className="hiring-sidebar">
          <div className="hiring-brand"><ChipIcon /><strong>AI Hiring</strong></div>
          <nav aria-label="Dashboard preview navigation">
            <span className="is-active"><HomeIcon />Dashboard</span>
            <span><UsersIcon />Applicants</span>
            <span><BriefcaseIcon />Jobs</span>
            <span><ScreenIcon />Screening</span>
            <span><GearIcon />Settings</span>
          </nav>
        </aside>
        <div className="hiring-main">
          <div className="hiring-dashboard-heading">
            <div><strong>Hiring Dashboard</strong><span>Manage applicants and track hiring progress</span></div>
            <div className="hiring-heading-actions"><BellIcon /><div className="hiring-avatar" /></div>
          </div>
          <div className="hiring-stats">
            <div><span className="hiring-stat-icon"><UsersIcon /></span><div><strong>128</strong><small>Applicants</small></div></div>
            <div><span className="hiring-stat-icon"><ChartIcon /></span><div><strong>24</strong><small>Shortlisted</small></div></div>
            <div><span className="hiring-stat-icon is-success"><CheckIcon /></span><div><strong>8</strong><small>Hired</small></div></div>
          </div>
          <div className="hiring-match-panel">
            <strong>Resume Match (AI)</strong>
            <div className="hiring-match-list">
              {matches.map((candidate, index) => (
                <div className="hiring-match-row" key={candidate.name}>
                  <span className="hiring-candidate-avatar" aria-hidden="true">C{index + 1}</span>
                  <div className="hiring-progress"><span style={{ width: candidate.width }} /></div>
                  <b className={candidate.value < 80 ? "is-warning" : ""}>{candidate.value}%</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChipIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M17 9h4M3 15h4M17 15h4" /></svg>;
}

function HomeIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6" /></svg>;
}

function BriefcaseIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M9 7V5h6v2M3 12h18" /></svg>;
}

function ScreenIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M8 9l2 2 5-5" /></svg>;
}

function GearIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19 12v-2l-2-.5-.5-1.2 1-1.8-1.4-1.4-1.8 1-1.2-.5L12 3h-2l-.5 2.6-1.2.5-1.8-1-1.4 1.4 1 1.8-.5 1.2L3 10v2l2.6.5.5 1.2-1 1.8 1.4 1.4 1.8-1 1.2.5.5 2.6h2l.5-2.6 1.2-.5 1.8 1 1.4-1.4-1-1.8.5-1.2L21 14v-2h-2Z" /></svg>;
}

function BellIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7M10 20h4" /></svg>;
}

function ChartIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7" /></svg>;
}

function CheckIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>;
}
