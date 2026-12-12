import 'server-only';

// Public numbers for the home page "doors". Cached for an hour.
// Any failure, or a zero, returns null and the UI simply leaves that number out.

const HOUR = 3600;

export async function githubStars(repoUrl: string | null | undefined): Promise<number | null> {
  const m = repoUrl?.match(/github\.com\/([^/]+)\/([^/#?]+)/);
  if (!m) return null;
  try {
    const res = await fetch(`https://api.github.com/repos/${m[1]}/${m[2].replace(/\.git$/, '')}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        // Optional: avoids GitHub's 60-requests-an-hour limit on shared hosts.
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      next: { revalidate: HOUR },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { stargazers_count?: number };
    return data.stargazers_count ? data.stargazers_count : null;
  } catch {
    return null;
  }
}

export async function npmMonthlyDownloads(npmUrl: string | null | undefined): Promise<number | null> {
  const m = npmUrl?.match(/npmjs\.com\/package\/((?:@[^/]+\/)?[^/#?]+)/);
  if (!m) return null;
  try {
    const res = await fetch(`https://api.npmjs.org/downloads/point/last-month/${m[1]}`, {
      next: { revalidate: HOUR },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { downloads?: number };
    return data.downloads ? data.downloads : null;
  } catch {
    return null;
  }
}

export function compact(n: number) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}
