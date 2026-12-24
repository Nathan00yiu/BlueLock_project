import type { NextConfig } from "next";

// When building for GitHub Pages the site is served from /BlueLock_project/.
const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGithubPages ? "/BlueLock_project" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
