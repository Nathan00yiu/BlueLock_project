/**
 * Prefixes a root-relative public asset path with the configured basePath.
 * Required for GitHub Pages, where the site is served from /BlueLock_project/.
 * In local dev NEXT_PUBLIC_BASE_PATH is empty, so paths are unchanged.
 */
export const asset = (path: string): string =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
