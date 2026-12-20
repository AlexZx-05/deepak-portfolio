"use client";

import { useEffect, useState } from "react";

type Activity = {
  message: string;
  repo: string;
  repoUrl: string;
  date: string;
  activity: string;
};

type GithubTickerData = {
  username: string;
  activity: Activity | null;
  configured: boolean;
  currentProject: string;
};

const techStack = [
  { name: "React", mark: "⚛" },
  { name: "Next.js", mark: "N" },
  { name: "TypeScript", mark: "TS" },
  { name: "JavaScript", mark: "JS" },
  { name: "Python", mark: "Py" },
  { name: "FastAPI", mark: "FA" },
  { name: "Node.js", mark: "N" },
  { name: "AWS", mark: "AWS" },
  { name: "Docker", mark: "D" },
  { name: "PostgreSQL", mark: "PG" },
  { name: "MongoDB", mark: "M" },
  { name: "LangChain", mark: "LC" }
];

function relativeTime(date: string) {
  if (!date) return "recently";
  const elapsed = Date.now() - new Date(date).getTime();
  if (!Number.isFinite(elapsed) || elapsed < 0) return "recently";
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function DeveloperActivityTicker() {
  const [data, setData] = useState<GithubTickerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/github?live=1", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub activity unavailable");
        return response.json();
      })
      .then((value: GithubTickerData) => {
        if (active) setData(value);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const currentProject = data?.currentProject || "AI Workflow Automation";
  const activity = data?.activity;
  const activityText = activity
    ? `${activity.activity}: ${activity.message}`
    : "Latest GitHub activity unavailable";

  const items = (
    <>
      <span className="dat-building">Currently Building: <strong>{currentProject}</strong></span>
      <span className="dat-divider" aria-hidden="true" />
      {loading ? (
        <span className="dat-loading">Loading GitHub activity...</span>
      ) : activity ? (
        <span className="dat-github">
          <span className="dat-github-label">{activity.activity}</span>
          <a href={activity.repoUrl} target="_blank" rel="noreferrer">{activity.repo}</a>
          <span>{activityText.replace(`${activity.activity}: `, "")}</span>
          <time dateTime={activity.date}>{relativeTime(activity.date)}</time>
        </span>
      ) : (
        <a className="dat-github dat-empty" href={`https://github.com/${data?.username || "AlexZx-05"}`} target="_blank" rel="noreferrer">
          View GitHub profile
        </a>
      )}
      <span className="dat-divider" aria-hidden="true" />
      {techStack.map((tech) => (
        <span className="dat-tech" key={tech.name}>
          <b aria-hidden="true">{tech.mark}</b>
          {tech.name}
        </span>
      ))}
    </>
  );

  return (
    <aside className="developer-activity-ticker" aria-label="Live developer activity">
      <style>{`
        .developer-activity-ticker {
          position:absolute;
          left:50%;
          right:auto;
          width:min(calc(100% - 96px), 1400px);
          bottom:24px;
          z-index:30;
          height:64px;
          display:flex;
          align-items:center;
          overflow:hidden;
          border:1px solid rgba(255,255,255,.08);
          border-radius:8px;
          background:rgba(16,16,16,.82);
          box-shadow:0 16px 40px rgba(0,0,0,.28);
          backdrop-filter:blur(14px);
          -webkit-backdrop-filter:blur(14px);
          transform:translateX(-50%);
        }
        .dat-live {
          flex:0 0 128px;
          width:128px;
          height:100%;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:.42rem;
          border-right:1px solid rgba(255,178,26,.16);
          background:rgba(16,16,16,.96);
          color:#62df9a;
          font-size:.72rem;
          font-weight:800;
          letter-spacing:.08em;
          text-transform:uppercase;
          z-index:2;
          white-space:nowrap;
        }
        .dat-live i { width:7px; height:7px; flex:0 0 auto; border-radius:50%; background:#48d087; box-shadow:0 0 0 4px rgba(72,208,135,.10); animation:datPulse 2s ease-in-out infinite; }
        .dat-track-window {
          position:relative;
          min-width:0;
          flex:1 1 auto;
          height:100%;
          overflow:hidden;
        }
        .dat-track-window::before,.dat-track-window::after {
          content:"";
          position:absolute;
          top:0;
          bottom:0;
          z-index:1;
          width:28px;
          pointer-events:none;
        }
        .dat-track-window::before {
          left:0;
          background:linear-gradient(90deg,rgba(16,16,16,.98),rgba(16,16,16,0));
        }
        .dat-track-window::after {
          right:0;
          background:linear-gradient(270deg,rgba(16,16,16,.98),rgba(16,16,16,0));
        }
        .dat-track {
          position:relative;
          z-index:0;
          width:max-content;
          height:100%;
          display:flex;
          align-items:center;
          gap:0;
          white-space:nowrap;
          animation:datMarquee 38s linear infinite;
        }
        .dat-track:hover { animation-play-state:paused; }
        .dat-track-group { display:flex; align-items:center; gap:1.15rem; padding-right:1.15rem; }
        .dat-building,.dat-github,.dat-loading,.dat-tech { display:inline-flex; align-items:center; }
        .dat-divider { width:1px; height:24px; background:rgba(255,178,26,.18); }
        .dat-building { color:#9c9c97; font-size:.78rem; }
        .dat-building strong { margin-left:.28rem; color:#f5f5ef; }
        .dat-github { gap:.55rem; color:#9c9c97; font-size:.76rem; }
        .dat-github a { color:#f5f5ef; font-weight:800; text-decoration:none; }
        .dat-github time { color:#ffb21a; }
        .dat-github-label { color:#ffb21a; font-weight:800; }
        .dat-empty { color:#ffb21a; }
        .dat-loading { color:#9c9c97; font-size:.76rem; }
        .dat-tech { gap:.42rem; height:30px; padding:0 .58rem 0 .38rem; border:1px solid rgba(255,255,255,.07); border-radius:999px; background:rgba(255,255,255,.035); color:#c8c8c2; font-size:.72rem; animation:datFloat 4.2s ease-in-out infinite; }
        .dat-tech:nth-of-type(3n) { animation-delay:-1.4s; }
        .dat-tech:nth-of-type(3n + 1) { animation-delay:-2.6s; }
        .dat-tech b { width:22px; height:22px; display:grid; place-items:center; border-radius:50%; background:#171717; color:#ffb21a; font-size:.58rem; }
        @keyframes datMarquee { to { transform:translateX(-50%); } }
        @keyframes datPulse { 0%,100% { box-shadow:0 0 0 4px rgba(72,208,135,.10); } 50% { box-shadow:0 0 0 7px rgba(72,208,135,.03); } }
        @keyframes datFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-2px); } }
        @media (min-width:768px) and (max-width:1023.98px) {
          .developer-activity-ticker {
            width:calc(100% - 56px);
          }
        }
        @media (max-width:767.98px) {
          .developer-activity-ticker {
            order:3;
            position:relative;
            left:auto;
            right:auto;
            bottom:auto;
            width:auto;
            margin:.25rem 16px calc(env(safe-area-inset-bottom) + .75rem);
            height:52px;
            border-radius:7px;
            transform:none;
          }
          .dat-live { flex-basis:108px; width:108px; font-size:.66rem; }
          .dat-track-window { max-width:calc(100% - 108px); }
          .dat-building { flex:0 0 auto; min-width:max-content; }
          .dat-track { gap:0; animation-duration:32s; }
          .dat-track-group > .dat-divider,
          .dat-track-group > .dat-github,
          .dat-track-group > .dat-loading { display:none; }
          .dat-track-group { gap:.8rem; padding-right:.8rem; }
          .dat-building { font-size:.68rem; }
          .dat-tech { height:26px; font-size:.66rem; }
          .dat-tech b { width:19px; height:19px; }
          .dat-track-window::before,.dat-track-window::after { width:20px; }
        }
        @media (prefers-reduced-motion:reduce) {
          .dat-track,.dat-live i,.dat-tech { animation:none; }
        }
      `}</style>
      <div className="dat-live"><i aria-hidden="true" />Live Now</div>
      <div className="dat-track-window">
        <div className="dat-track">
          <div className="dat-track-group">{items}</div>
          <div className="dat-track-group" aria-hidden="true">{items}</div>
        </div>
      </div>
    </aside>
  );
}
