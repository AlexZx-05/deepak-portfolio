import { NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getUsername() {
  try {
    const db = await getDb();
    const setting = await db.collection("settings").findOne({ key: "github" });
    return String(setting?.username || process.env.GITHUB_USERNAME || "AlexZx-05");
  } catch {
    return process.env.GITHUB_USERNAME || "AlexZx-05";
  }
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const username = await getUsername();
  const currentProject = process.env.GITHUB_CURRENT_PROJECT || "AI Workflow Automation";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Deepak-Sharma-Portfolio"
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let repos: Array<{ name: string; description?: string; url: string; stargazerCount: number; primaryLanguage?: { name?: string } }> = [];
  let contributions: unknown[] = [];

  if (token) {
    const graphResponse = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query PortfolioGithub($login: String!) { user(login: $login) { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { name description url stargazerCount primaryLanguage { name } } } } contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`,
        variables: { login: username }
      }),
      next: { revalidate: 900 }
    });

    if (graphResponse.ok) {
      const data = await graphResponse.json();
      const user = data.data?.user;
      repos = user?.pinnedItems?.nodes ?? [];
      contributions = user?.contributionsCollection?.contributionCalendar?.weeks?.flatMap(
        (week: { contributionDays: unknown[] }) => week.contributionDays
      ) ?? [];
    }
  }

  if (!repos.length) {
    const repoResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`, {
      headers,
      next: { revalidate: 900 }
    });
    if (repoResponse.ok) {
      const repoData = await repoResponse.json();
      repos = Array.isArray(repoData) ? repoData.map((repo: any) => ({
        name: repo.name,
        description: repo.description,
        url: repo.html_url,
        stargazerCount: repo.stargazers_count,
        primaryLanguage: { name: repo.language }
      })) : [];
    }
  }

  let activity: { message: string; repo: string; repoUrl: string; date: string; activity: string } | null = null;
  const repoResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=3`, {
    headers,
    cache: "no-store"
  });

  if (repoResponse.ok) {
    const recentRepos = await repoResponse.json();

    if (Array.isArray(recentRepos) && recentRepos.length) {
      const pushedRepo = recentRepos.find((repo: any) => repo.pushed_at) || recentRepos[0];
      const commitResponse = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(pushedRepo.name)}/commits?per_page=1`,
        { headers, cache: "no-store" }
      );

      if (commitResponse.ok) {
        const commits = await commitResponse.json();
        const latestCommit = Array.isArray(commits) ? commits[0] : null;
        if (latestCommit) {
          activity = {
            message: latestCommit.commit?.message?.split("\n")[0] || "Pushed updates",
            repo: `${username}/${pushedRepo.name}`,
            repoUrl: pushedRepo.html_url,
            date: latestCommit.commit?.committer?.date || pushedRepo.pushed_at,
            activity: "Latest Push"
          };
        }
      }
    }
  }

  const response = NextResponse.json({
    username,
    configured: true,
    repos,
    contributions,
    activity,
    currentProject
  });
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  return response;
}
