/**
 * Tool registry — the single source of truth for routing, navigation,
 * metadata, structured data, internal linking and the sitemap.
 *
 * Adding a tool means adding one configuration file and one line here.
 * Nothing else needs editing.
 */

import imageCompressor from "./image-compressor";
import compressJpg from "./compress-jpg";
import compressPng from "./compress-png";
import compressToTarget from "./compress-image-to-100kb";
import jpgToWebp from "./jpg-to-webp";
import pngToWebp from "./png-to-webp";
import webpToJpg from "./webp-to-jpg";
import imageConverter from "./image-converter";
import imageResizer from "./image-resizer";
import imageCropper from "./image-cropper";
import imageToPdf from "./image-to-pdf";
import planned from "./planned";

const configured = [
  imageCompressor,
  compressToTarget,
  compressJpg,
  compressPng,
  imageResizer,
  imageConverter,
  jpgToWebp,
  pngToWebp,
  webpToJpg,
  imageCropper,
  imageToPdf,
];

export const TOOLS_BASE_PATH = "/tools";

export const CATEGORIES = {
  compress: { label: "Compress", order: 1 },
  resize: { label: "Resize", order: 2 },
  convert: { label: "Convert", order: 3 },
  edit: { label: "Edit", order: 4 },
};

export const ALL_TOOLS = [...configured, ...planned];

/** Tools with a working page. Everything that generates a URL uses this list. */
export const LIVE_TOOLS = configured.filter((tool) => tool.status === "live");

export const PLANNED_TOOLS = ALL_TOOLS.filter((tool) => tool.status === "planned");

const bySlug = new Map(ALL_TOOLS.map((tool) => [tool.slug, tool]));

export function getTool(slug) {
  return bySlug.get(slug) || null;
}

export function getLiveTool(slug) {
  const tool = bySlug.get(slug);
  return tool && tool.status === "live" ? tool : null;
}

export function toolPath(slug) {
  return `${TOOLS_BASE_PATH}/${slug}`;
}

/** Featured tools for the homepage grid, in registry order. */
export function getFeaturedTools() {
  return LIVE_TOOLS.filter((tool) => tool.featured);
}

/**
 * Resolve a tool's related slugs to live tools only, so internal links never
 * point at a page that doesn't exist yet. As tools launch, the links appear.
 */
export function getRelatedTools(tool, limit = 4) {
  const related = (tool?.relatedTools || [])
    .map((slug) => getLiveTool(slug))
    .filter((candidate) => candidate && candidate.slug !== tool.slug);

  if (related.length >= limit) return related.slice(0, limit);

  // Top up with other live tools so the section is never sparse.
  const seen = new Set([tool?.slug, ...related.map((t) => t.slug)]);
  const filler = LIVE_TOOLS.filter((candidate) => !seen.has(candidate.slug));

  return [...related, ...filler].slice(0, limit);
}

/** Live tools grouped by category, for the tools index and the footer. */
export function getToolsByCategory() {
  const groups = new Map();

  for (const tool of LIVE_TOOLS) {
    if (!groups.has(tool.category)) groups.set(tool.category, []);
    groups.get(tool.category).push(tool);
  }

  return [...groups.entries()]
    .map(([key, tools]) => ({
      key,
      label: CATEGORIES[key]?.label || key,
      order: CATEGORIES[key]?.order ?? 99,
      tools,
    }))
    .sort((a, b) => a.order - b.order);
}

/** Breadcrumb trail for a tool page, derived rather than authored per tool. */
export function getBreadcrumbs(tool) {
  return [
    { name: "Home", path: "/" },
    { name: "Tools", path: TOOLS_BASE_PATH },
    { name: tool.name, path: toolPath(tool.slug) },
  ];
}
