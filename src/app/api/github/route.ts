import { NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";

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
  const eventResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=20`, {
    headers,
    next: { revalidate: 900 }
  });

  if (eventResponse.ok) {
    const events = await eventResponse.json();
    const pushEvent = Array.isArray(events)
      ? events.find((event: any) => event.type === "PushEvent" && event.payload?.commits?.length)
      : null;

    if (pushEvent) {
      const latestCommit = pushEvent.payload.commits.at(-1);
      activity = {
        message: latestCommit?.message?.split("\n")[0] || "Pushed updates",
        repo: pushEvent.repo.name,
        repoUrl: `https://github.com/${pushEvent.repo.name}`,
        date: pushEvent.created_at,
        activity: "Latest commit"
      };
    } else {
      const latestEvent = Array.isArray(events) ? events[0] : null;
      if (latestEvent) {
        const activityName = latestEvent.type?.replace("Event", "") || "Repository activity";
        activity = {
          message: latestEvent.payload?.action || "Repository activity",
          repo: latestEvent.repo.name,
          repoUrl: `https://github.com/${latestEvent.repo.name}`,
          date: latestEvent.created_at,
          activity: `Latest ${activityName}`
        };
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
  response.headers.set("Cache-Control", "public, s-maxage=900, stale-while-revalidate=3600");
  return response;
}
