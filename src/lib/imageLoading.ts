/**
 * Utilities for resilient image loading on mobile & slow/flaky connections.
 */

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Returns true when the user has enabled Data Saver or is on a very slow
 * cellular connection (slow-2g / 2g), so non-essential layers like 2.5D cutouts
 * can be skipped to prioritize loading the main manga panel fast.
 */
export function isConstrainedNetwork(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
}

/**
 * Appends a retry cache-buster query param without breaking existing query strings
 * (such as `?v=2`).
 */
export function withRetryParam(url: string, attempt: number): string {
  if (!url || attempt <= 0) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}retry=${attempt}`;
}

/**
 * Derives the original PNG path from an optimized WebP path as a compatibility
 * fallback for older browsers or failed WebP fetches.
 *
 * - `/panels/optimized/edited/{char}/{file}.webp` -> `/panels/edited/{char}/{file}.png`
 * - `/panels/optimized/cutouts/{char}/{file}.webp` -> `/panels/edited/{char}/{file}.png`
 * - `/panels/optimized/originals/{char}/{file}.webp` -> `/panels/{char}/{file}.png`
 * - `/panels/optimized/thumbs/{char}/{file}.webp` -> `/panels/edited/{char}/{file}.png`
 */
export function toLegacyPngFallback(url: string): string | null {
  if (!url) return null;
  const [pathPart, queryPart] = url.split("?");
  if (!pathPart.endsWith(".webp")) return null;

  let converted = pathPart;
  if (converted.includes("/panels/optimized/edited/")) {
    converted = converted
      .replace("/panels/optimized/edited/", "/panels/edited/")
      .replace(/\.webp$/, ".png");
  } else if (converted.includes("/panels/optimized/mobile/")) {
    converted = converted
      .replace("/panels/optimized/mobile/", "/panels/edited/")
      .replace(/\.webp$/, ".png");
  } else if (converted.includes("/panels/optimized/cutouts/")) {
    converted = converted
      .replace("/panels/optimized/cutouts/", "/panels/edited/")
      .replace(/\.webp$/, ".png");
  } else if (converted.includes("/panels/optimized/originals/")) {
    converted = converted
      .replace("/panels/optimized/originals/", "/panels/")
      .replace(/\.webp$/, ".png");
  } else if (converted.includes("/panels/optimized/thumbs/")) {
    converted = converted
      .replace("/panels/optimized/thumbs/", "/panels/edited/")
      .replace(/\.webp$/, ".png");
  } else {
    return null;
  }

  return queryPart ? `${converted}?${queryPart}` : converted;
}
