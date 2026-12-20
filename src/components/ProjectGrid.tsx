"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProjectContent } from "../lib/content";

export default function ProjectGrid({ projects }: { projects: ProjectContent[] }) {
  const [activeTag, setActiveTag] = useState("All");
  const filters = ["All", "Web Apps", "Mobile Apps", "AI / Automation"];
  const visibleProjects = useMemo(
    () => activeTag === "All" ? projects : projects.filter((project) => getProjectCategory(project) === activeTag),
    [activeTag, projects]
  );

  return (
    <>
      <div className="project-filter" role="group" aria-label="Project filters">
        {filters.map((filter) => (
          <button
            className={filter === activeTag ? "is-active" : ""}
            type="button"
            key={filter}
            aria-pressed={filter === activeTag}
            onClick={() => setActiveTag(filter)}
          >
            <FilterIcon filter={filter} />
            <span>{filter}</span>
          </button>
        ))}
      </div>
      <div className="project-grid">
        {visibleProjects.map((project) => (
          <article className="project-card" key={project.id}>
            <ProjectPreview project={project} />
            <div className="project-card-title">
              <h3>
                <Link href={`/projects/${encodeURIComponent(project.id)}`}>{project.title}</Link>
              </h3>
            </div>
            {project.description ? <p>{project.description}</p> : null}
            {project.tags.length ? (
              <ProjectTechStack project={project} />
            ) : null}
            <div className="project-links">
              {project.liveUrl ? (
                <a className="project-live-link" href={project.liveUrl} target="_blank" rel="noreferrer">
                  Live Demo <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {project.githubUrl ? (
                <a className="project-code-link" href={project.githubUrl} target="_blank" rel="noreferrer">
                  <GitHubIcon />
                  <span>View Code</span>
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      {!visibleProjects.length ? (
        <p className="projects-empty-state">Projects are being curated. Please check back soon.</p>
      ) : null}
    </>
  );
}

function ProjectPreview({ project }: { project: ProjectContent }) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const showPlaceholder = !project.image || imageUnavailable;

  return (
    <div className={`project-visual project-image-visual${showPlaceholder ? " project-placeholder" : ""}`}>
      {!showPlaceholder ? (
        <img
          src={project.image}
          alt={`${project.title} project preview`}
          loading="lazy"
          decoding="async"
          onError={() => setImageUnavailable(true)}
        />
      ) : (
        <div className="project-placeholder-content" aria-hidden="true">
          <span>PROJECT PREVIEW</span>
          <strong>{project.title}</strong>
        </div>
      )}
      <ProjectExternalLink project={project} />
    </div>
  );
}

function ProjectTechStack({ project }: { project: ProjectContent }) {
  const [expanded, setExpanded] = useState(false);
  const visibleTags = expanded ? project.tags : project.tags.slice(0, 5);
  const hiddenCount = project.tags.length - visibleTags.length;

  return (
    <div className="project-tech-stack">
      <ul className="project-tech-tags" aria-label={`${project.title} technology stack`}>
        {visibleTags.map((tag) => <li key={tag}>{tag}</li>)}
        {hiddenCount > 0 ? (
          <li className="project-tech-more">
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(true)}>
              +{hiddenCount} more
            </button>
          </li>
        ) : null}
        {expanded && project.tags.length > 5 ? (
          <li className="project-tech-more">
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(false)}>
              Show less
            </button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function getProjectCategory(project: ProjectContent) {
  const tags = project.tags.map((tag) => tag.toLowerCase());
  const text = `${tags.join(" ")} ${project.title} ${project.description}`.toLowerCase();

  if (/(mobile|android|ios|react native|expo|flutter)/.test(text)) return "Mobile Apps";
  if (/(ai|automation|llm|openai|python|fastapi|pinecone|machine learning)/.test(text)) return "AI / Automation";
  return "Web Apps";
}

function FilterIcon({ filter }: { filter: string }) {
  if (filter === "All") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></svg>;
  }
  if (filter === "Mobile Apps") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M10 18.5h4" /></svg>;
  }
  if (filter === "AI / Automation") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M17 9h4M3 15h4M17 15h4" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    </svg>
  );
}

function ProjectExternalLink({ project }: { project: ProjectContent }) {
  const href = project.liveUrl || `/projects/${encodeURIComponent(project.id)}`;
  const external = Boolean(project.liveUrl);

  return (
    <a
      className="project-external-link"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={external ? `Open ${project.title} live demo` : `View ${project.title} project details`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
    </a>
  );
}

