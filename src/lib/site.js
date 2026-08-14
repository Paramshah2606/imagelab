/**
 * Global, non-tool-specific site constants.
 * Everything that needs an absolute URL derives from SITE_URL.
 */

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://imagelabs.vercel.app";

export const SITE_URL = rawUrl.replace(/\/+$/, "");

export const SITE = {
  name: "ImageLab",
  tagline: "Fast, private image tools that run in your browser",
  description:
    "Free image tools that run entirely in your browser. Compress, resize and convert images without uploading them anywhere.",
  locale: "en_US",
  lang: "en",
  twitter: "@imagelab",
};

/** Build an absolute URL from a site-relative path. */
export function absoluteUrl(path = "/") {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
