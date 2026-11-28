/**
 * Resolves a public/asset path against Vite's configured BASE_URL so assets work
 * identically at "/" (local / AI Studio dev preview) and "/MY-PORTFOLIO/" (GitHub Pages).
 * Safely falls back to "/" in non-Vite environments such as Node unit tests.
 */
export function getBaseUrl(): string {
  const rawBase =
    (typeof import.meta !== 'undefined' &&
      (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ||
    '/';
  return rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
}

export function resolveAssetUrl(relativePath: string, baseOverride?: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base = baseOverride
    ? baseOverride.endsWith('/')
      ? baseOverride
      : `${baseOverride}/`
    : getBaseUrl();
  return `${base}${cleanPath}`;
}

/**
 * Extracts a project slug from hash routes (#/projects/<id>), query params (?project=<id>),
 * or legacy pathname routes (/projects/<id> or /MY-PORTFOLIO/projects/<id>).
 */
export function extractProjectSlugFromLocation(
  pathname: string,
  search: string,
  hash: string
): string | null {
  const hashMatch = hash.match(/^#\/?projects\/([a-z0-9-]+)\/?$/i);
  if (hashMatch) {
    return hashMatch[1].toLowerCase();
  }

  const param = new URLSearchParams(search).get('project');
  if (param) {
    return param.toLowerCase();
  }

  const pathMatch = pathname.match(/(?:^|\/)projects\/([a-z0-9-]+)\/?$/i);
  if (pathMatch) {
    return pathMatch[1].toLowerCase();
  }

  return null;
}

/**
 * Builds a static-hosting-compatible hash route URL for a project case study.
 */
export function buildProjectHashPath(projectId: string): string {
  return `#/projects/${projectId}`;
}
