"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "../lib/content";

type Repo = {
  name: string;
  description?: string;
  url: string;
  homepageUrl?: string;
  stargazerCount?: number;
  forkCount?: number;
  visibility: "PUBLIC" | "PRIVATE";
  primaryLanguage?: { name?: string; color?: string };
  repositoryTopics?: Array<{ topic: { name: string } }>;
  owner?: string;
  updatedAt?: string;
};

type Contribution = {
  date: string;
  contributionCount: number;
};

type GitHubData = {
  username: string;
  repos: Repo[];
  contributions: Contribution[];
  configured: boolean;
  pinnedSource?: string;
};

export default function GitHubActivity({ content }: { content: SiteContent["github"] }) {
  const [data, setData] = useState<GitHubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const requestInFlight = useRef(false);

  async function loadRepositories(forceRefresh = false) {
    if (requestInFlight.current) return;
    requestInFlight.current = true;

    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    if (forceRefresh && !data) setLoading(true);
    setError(false);
    setErrorMessage("");

    try {
      const url = forceRefresh ? `/api/github?refresh=${Date.now()}` : "/api/github";
      const response = await fetch(url, { cache: "no-store" });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(getApiError(payload) || "GitHub data unavailable. Please retry.");
      }
      if (!isGitHubData(payload)) throw new Error("GitHub returned an invalid repository response. Please retry.");
      setData(payload);
    } catch (requestError) {
      setError(true);
      setErrorMessage(requestError instanceof Error
        ? requestError.message
        : "GitHub activity is temporarily unavailable. Please retry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      requestInFlight.current = false;
    }
  }

  useEffect(() => {
    void loadRepositories();
  }, []);

  if (!data?.configured && !loading && !error) return null;

  return (
    <section className="section github-section" id="github">
      <div className="container">
        <div className="section-heading github-section-heading">
          <div>
            <p className="eyebrow">LIVE GITHUB</p>
            <h2>Recent Developer Activity</h2>
            <p className="github-section-intro">A curated list of my pinned GitHub repositories, featuring real projects, experiments, and open-source work.</p>
          </div>
          <div className="github-header-actions">
            <a className="github-profile-button" href={`https://github.com/${data?.username || "AlexZx-05"}`} target="_blank" rel="noreferrer">
              <GitHubIcon />
              <span>GitHub</span>
              <b aria-hidden="true">→</b>
            </a>
            <button className="github-refresh-button" type="button" onClick={() => void loadRepositories(true)} disabled={refreshing || loading}>
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>
        {loading ? (
          <div className="github-loading" role="status" aria-live="polite">
            {[0, 1, 2, 3, 4, 5].map((item) => <span key={item} />)}
          </div>
        ) : error ? (
          <div className="github-error" role="alert">
            <p>{errorMessage || "GitHub activity is temporarily unavailable. Please retry."}</p>
            <button className="github-retry-button" type="button" onClick={() => void loadRepositories(true)} disabled={refreshing}>
              {refreshing ? "Retrying…" : "Retry"}
            </button>
          </div>
        ) : !data || !data.repos.length ? (
          <p className="github-empty" role="status">No pinned repositories found.</p>
        ) : (
          <div className="github-repos">
            {data.repos.slice(0, 6).map((repo) => (
              <RepositoryCard repo={repo} key={repo.url} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function isRepo(value: unknown): value is Repo {
  if (typeof value !== "object" || value === null) return false;
  const repo = value as Record<string, unknown>;
  return typeof repo.name === "string" &&
    typeof repo.url === "string" &&
    (repo.stargazerCount === undefined || typeof repo.stargazerCount === "number") &&
    (repo.forkCount === undefined || typeof repo.forkCount === "number") &&
    (repo.visibility === "PUBLIC" || repo.visibility === "PRIVATE");
}

function isGitHubData(value: unknown): value is GitHubData {
  if (typeof value !== "object" || value === null) return false;
  const payload = value as Record<string, unknown>;
  return typeof payload.username === "string" &&
    typeof payload.configured === "boolean" &&
    Array.isArray(payload.repos) &&
    payload.repos.every(isRepo) &&
    Array.isArray(payload.contributions);
}

function getApiError(value: unknown) {
  if (typeof value !== "object" || value === null) return "";
  const message = (value as Record<string, unknown>).error;
  return typeof message === "string" ? message : "";
}

function RepositoryCard({ repo }: { repo: Repo }) {
  const topics = repo.repositoryTopics?.map((item) => item.topic.name).filter(Boolean) ?? [];
  const language = repo.primaryLanguage?.name;
  const badges = Array.from(new Set(topics.filter((topic) => topic !== language))).slice(0, 4);
  const visibility = repo.visibility === "PRIVATE" ? "Private" : "Public";
  const homepageUrl = getSafeHomepageUrl(repo.homepageUrl);
  const updatedDate = formatUpdatedAt(repo.updatedAt);
  const languageColor = repo.primaryLanguage?.color && /^#[\da-f]{6}$/i.test(repo.primaryLanguage.color)
    ? repo.primaryLanguage.color
    : "#ffc400";

  return (
    <article className="github-repo-card" tabIndex={0}>
      <div className="github-repo-header">
        <span className="github-repo-icon" aria-hidden="true"><RepositoryIcon name={repo.name} /></span>
        <h3>{repo.name}</h3>
        <span className="github-visibility"><GitHubIcon />{visibility}</span>
      </div>
      {repo.description ? <p className="github-repo-description">{repo.description}</p> : null}
      {language || badges.length ? (
        <ul className="github-repo-tags" aria-label={`${repo.name} technologies`}>
          {language ? (
            <li className="github-language-tag">
              <span className="github-language-dot" style={{ backgroundColor: languageColor }} aria-hidden="true" />
              {language}
            </li>
          ) : null}
          {badges.map((badge) => <li key={badge}>{badge}</li>)}
        </ul>
      ) : null}
      {updatedDate ? <time className="github-repo-updated" dateTime={repo.updatedAt}>Updated {updatedDate}</time> : null}
      <div className="github-repo-footer">
        <div className="github-repo-links">
          <a href={repo.url} target="_blank" rel="noreferrer">View Repo <span aria-hidden="true">→</span></a>
          {homepageUrl ? (
            <a className="github-live-demo" href={homepageUrl} target="_blank" rel="noreferrer">
              Live Demo <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
        {typeof repo.stargazerCount === "number" || typeof repo.forkCount === "number" ? (
          <div className="github-repo-stats" aria-label="Repository statistics">
            {typeof repo.stargazerCount === "number" ? (
              <span><StarIcon /><b>{repo.stargazerCount}</b></span>
            ) : null}
            {typeof repo.forkCount === "number" ? (
              <span><ForkIcon /><b>{repo.forkCount}</b></span>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function getSafeHomepageUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function formatUpdatedAt(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function GitHubIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" /></svg>;
}

function StarIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" /></svg>;
}

function ForkIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2" /><circle cx="18" cy="5" r="2" /><circle cx="12" cy="19" r="2" /><path d="M6 7v3c0 2 2 3 6 3s6-1 6-3V7M12 13v4" /></svg>;
}

function RepositoryIcon({ name }: { name: string }) {
  const text = name.toLowerCase();
  if (/(ai|gpt|civic|assistant|chat)/.test(text)) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M17 9h4M3 15h4M17 15h4M10 14v-4l4 4v-4" /></svg>;
  }
  if (/(network|monitor|pulse|dashboard|analytics)/.test(text)) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="m4 10 6-6 6 9 6-8" /></svg>;
  }
  if (/(mobile|app|flutter|fitness|track)/.test(text)) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2" /><path d="M10 18.5h4" /></svg>;
  }
  if (/(profile|portfolio|alex)/.test(text)) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2c0-3.3 2.7-6 6-6h2c3.3 0 6 2.7 6 6v2" /></svg>;
  }
  if (/(shop|store|grocery|cart)/.test(text)) {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /><path d="M3 4h2l2.5 11h10l2-7H7" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M14 4l-4 16" /></svg>;
}
