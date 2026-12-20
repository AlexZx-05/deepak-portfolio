import { NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PINNED_REPOSITORIES_QUERY = `
  query PortfolioPinnedRepositories($login: String!) {
    user(login: $login) {
      pinnedItems(first: 6, types: [REPOSITORY]) {
        nodes {
          ... on Repository {
            name
            description
            url
            homepageUrl
            stargazerCount
            forkCount
            visibility
            isPrivate
            updatedAt
            owner { login }
            primaryLanguage { name color }
            repositoryTopics(first: 8) { nodes { topic { name } } }
          }
        }
      }
      contributionsCollection {
        contributionCalendar {
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }
`;

type PinnedRepo = {
  name: string;
  description?: string;
  url: string;
  homepageUrl?: string;
  stargazerCount?: number;
  forkCount?: number;
  visibility: "PUBLIC" | "PRIVATE";
  primaryLanguage?: { name: string; color?: string };
  repositoryTopics: Array<{ topic: { name: string } }>;
  owner?: string;
  updatedAt?: string;
};

type GraphQLRepository = {
  name: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  stargazerCount: number;
  forkCount: number;
  visibility: "PUBLIC" | "PRIVATE";
  isPrivate: boolean;
  updatedAt: string;
  owner?: { login?: string } | null;
  primaryLanguage?: { name?: string; color?: string | null } | null;
  repositoryTopics?: {
    nodes?: Array<{ topic?: { name?: string | null } | null } | null> | null;
  } | null;
};

type GraphQLResponse = {
  data?: {
    user?: {
      pinnedItems?: { nodes?: Array<GraphQLRepository | null> | null } | null;
      contributionsCollection?: {
        contributionCalendar?: {
          weeks?: Array<{ contributionDays?: Array<{ date: string; contributionCount: number }> }>;
        };
      };
    } | null;
  };
  errors?: Array<{ message: string }>;
};

type RestActivityRepository = {
  name: string;
  html_url: string;
  pushed_at?: string | null;
};

type RestCommit = {
  commit?: {
    message?: string;
    committer?: { date?: string };
  };
};

function noCacheResponse(body: object, status = 200) {
  const response = NextResponse.json(body, { status });
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  return response;
}

function errorResponse(code: string, message: string, status: number) {
  return noCacheResponse({ error: message, code }, status);
}

function redactToken(message: string, token?: string) {
  return token ? message.split(token).join("[REDACTED]") : message;
}

async function getUsername() {
  try {
    const db = await getDb();
    const setting = await db.collection("settings").findOne({ key: "github" });
    const username = String(setting?.username || process.env.GITHUB_USERNAME || "AlexZx-05").trim();
    return username || "AlexZx-05";
  } catch (error) {
    console.warn("[api/github] Could not load the saved GitHub username; using the environment default.", {
      error: error instanceof Error ? error.name : "Unknown database error"
    });
    return process.env.GITHUB_USERNAME?.trim() || "AlexZx-05";
  }
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function stripHtml(value: string) {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

function extractPinnedRepositories(html: string, username: string): PinnedRepo[] | null {
  const markerIndex = html.search(/js-pinned-items-reorder-container|pinned-item-list/i);
  if (markerIndex < 0) return null;

  const section = html.slice(markerIndex, markerIndex + 80000);
  const cardPattern = /<li\b(?=[^>]*class=["'][^"']*\bpinned-item-list-item\b[^"']*["'])[^>]*>([\s\S]*?)<\/li>/gi;
  const repoHrefPattern = new RegExp(`href=["']/${escapeRegex(username)}/([^/"?#]+)["']`, "i");
  const cards: PinnedRepo[] = [];
  const seen = new Set<string>();

  for (const match of section.matchAll(cardPattern)) {
    const card = match[1];
    const href = card.match(repoHrefPattern);
    if (!href) continue;

    const name = decodeHtmlEntities(href[1]);
    if (name.toLowerCase() === username.toLowerCase() || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());

    const descriptionMatch = card.match(/<p\b[^>]*class=["'][^"']*\bpinned-item-desc\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
    const languageMatch = card.match(/<span\b[^>]*itemprop=["']programmingLanguage["'][^>]*>([\s\S]*?)<\/span>/i);
    const languageColorMatch = card.match(/class=["'][^"']*\brepo-language-color\b[^"']*["'][^>]*style=["'][^"']*background-color:\s*(#[\da-f]{3,8})/i);
    const language = languageMatch ? stripHtml(languageMatch[1]) : "";
    const visibility = /\bprivate\b/i.test(card.match(/<div\b[^>]*class=["'][^"']*\bBox\b[^"']*["']/i)?.[0] ?? "")
      ? "PRIVATE"
      : "PUBLIC";

    cards.push({
      name,
      description: descriptionMatch ? stripHtml(descriptionMatch[1]) || undefined : undefined,
      url: `https://github.com/${encodeURIComponent(username)}/${encodeURIComponent(name)}`,
      visibility,
      primaryLanguage: language
        ? {
            name: language,
            ...(languageColorMatch ? { color: languageColorMatch[1] } : {})
          }
        : undefined,
      repositoryTopics: [],
      owner: username
    });
  }

  return cards.slice(0, 6);
}

function mapGraphQLRepository(repo: GraphQLRepository, username: string): PinnedRepo {
  const language = repo.primaryLanguage?.name;
  const languageColor = repo.primaryLanguage?.color;
  const topics = repo.repositoryTopics?.nodes ?? [];

  return {
    name: repo.name,
    description: repo.description || undefined,
    url: repo.url,
    homepageUrl: repo.homepageUrl || undefined,
    stargazerCount: repo.stargazerCount,
    forkCount: repo.forkCount,
    visibility: repo.isPrivate ? "PRIVATE" : repo.visibility,
    primaryLanguage: language
      ? { name: language, ...(languageColor ? { color: languageColor } : {}) }
      : undefined,
    repositoryTopics: topics
      .map((item) => item?.topic?.name)
      .filter((name): name is string => Boolean(name))
      .map((name) => ({ topic: { name } })),
    owner: repo.owner?.login || username,
    updatedAt: repo.updatedAt
  };
}

async function getRecentActivity(username: string, headers: Record<string, string>) {
  try {
    const repoResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=3`,
      { headers, cache: "no-store" }
    );

    if (!repoResponse.ok) {
      console.warn("[api/github] Recent repository activity request failed.", { status: repoResponse.status });
      return null;
    }

    const recentRepos = await repoResponse.json() as RestActivityRepository[];
    if (!Array.isArray(recentRepos) || !recentRepos.length) return null;

    const pushedRepo = recentRepos.find((repo) => repo.pushed_at) || recentRepos[0];
    const commitResponse = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(pushedRepo.name)}/commits?per_page=1`,
      { headers, cache: "no-store" }
    );

    if (!commitResponse.ok) {
      console.warn("[api/github] Latest commit request failed.", { status: commitResponse.status });
      return null;
    }

    const commits = await commitResponse.json() as RestCommit[];
    const latestCommit = Array.isArray(commits) ? commits[0] : null;
    if (!latestCommit) return null;

    return {
      message: latestCommit.commit?.message?.split("\n")[0] || "Pushed updates",
      repo: `${username}/${pushedRepo.name}`,
      repoUrl: pushedRepo.html_url,
      date: latestCommit.commit?.committer?.date || pushedRepo.pushed_at || "",
      activity: "Latest Push"
    };
  } catch (error) {
    console.warn("[api/github] Recent activity request failed.", {
      error: error instanceof Error ? error.message : "Unknown GitHub API error"
    });
    return null;
  }
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN?.trim();
  const username = await getUsername();
  const currentProject = process.env.GITHUB_CURRENT_PROJECT || "AI Workflow Automation";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Deepak-Sharma-Portfolio"
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  let repos: PinnedRepo[] = [];
  let contributions: Array<{ date: string; contributionCount: number }> = [];
  let pinnedSource: "graphql" | "profile-html" | "none" = "none";
  let graphFailure: { status: number; details: string } | null = null;

  if (token) {
    try {
      const graphResponse = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "User-Agent": "Deepak-Sharma-Portfolio"
        },
        body: JSON.stringify({
          query: PINNED_REPOSITORIES_QUERY,
          variables: { login: username }
        }),
        cache: "no-store"
      });
      const result = await graphResponse.json() as GraphQLResponse;
      const user = result.data?.user;
      const nodes = user?.pinnedItems?.nodes;
      const errors = result.errors?.map((error) => error.message) ?? [];

      if (!graphResponse.ok || errors.length || !user || !Array.isArray(nodes)) {
        const details = redactToken(
          errors.join("; ") || `GitHub GraphQL returned HTTP ${graphResponse.status}.`,
          token
        );
        graphFailure = { status: graphResponse.status, details };
        console.error("[api/github] Pinned repository GraphQL request failed.", {
          username,
          status: graphResponse.status,
          details
        });
      } else {
        repos = nodes.filter((repo): repo is GraphQLRepository => repo !== null)
          .map((repo) => mapGraphQLRepository(repo, username));
        contributions = user.contributionsCollection?.contributionCalendar?.weeks
          ?.flatMap((week) => week.contributionDays ?? []) ?? [];
        pinnedSource = "graphql";
      }
    } catch (error) {
      graphFailure = {
        status: 502,
        details: redactToken(
          error instanceof Error ? error.message : "Unknown GraphQL network error",
          token
        )
      };
      console.error("[api/github] Pinned repository GraphQL request threw an error.", {
        username,
        details: graphFailure.details
      });
    }
  } else {
    console.warn("[api/github] GITHUB_TOKEN is not configured; trying public profile pins.");
  }

  if (pinnedSource !== "graphql") {
    let profileResponse: Response;
    try {
      profileResponse = await fetch(`https://github.com/${encodeURIComponent(username)}`, {
        headers: {
          Accept: "text/html",
          "User-Agent": "Deepak-Sharma-Portfolio"
        },
        cache: "no-store"
      });
    } catch (error) {
      console.error("[api/github] Public profile request failed.", {
        username,
        error: error instanceof Error ? error.message : "Unknown profile request error"
      });
      return errorResponse(
        "GITHUB_PROFILE_UNAVAILABLE",
        "GitHub pinned repositories could not be loaded. Please retry.",
        502
      );
    }

    if (!profileResponse.ok) {
      console.error("[api/github] Public profile request returned an error.", {
        username,
        status: profileResponse.status
      });
      return errorResponse(
        "GITHUB_PROFILE_UNAVAILABLE",
        "GitHub pinned repositories could not be loaded. Please retry.",
        502
      );
    }

    let profileHtml: string;
    try {
      profileHtml = await profileResponse.text();
    } catch (error) {
      console.error("[api/github] Could not read the public profile response.", {
        username,
        error: error instanceof Error ? error.message : "Unknown profile response error"
      });
      return errorResponse(
        "GITHUB_PROFILE_UNAVAILABLE",
        "GitHub pinned repositories could not be loaded. Please retry.",
        502
      );
    }

    const pinnedRepositories = extractPinnedRepositories(profileHtml, username);
    if (pinnedRepositories === null || pinnedRepositories.length === 0) {
      console.error("[api/github] Could not confirm pinned repositories from the public profile.", {
        username,
        graphqlStatus: graphFailure?.status ?? null
      });
      const message = token
        ? "GitHub could not confirm the pinned repositories. Please retry."
        : "GitHub's public profile did not provide a verifiable pinned repository list. Please retry.";
      return errorResponse("PINNED_REPOSITORIES_UNVERIFIED", message, 502);
    }

    repos = pinnedRepositories;
    pinnedSource = "profile-html";
  }

  const activity = token ? await getRecentActivity(username, headers) : null;
  return noCacheResponse({
    username,
    configured: true,
    repos,
    pinnedSource,
    contributions,
    activity,
    currentProject
  });
}
