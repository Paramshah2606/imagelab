import { absoluteUrl } from "@/lib/site";
import { LIVE_TOOLS, TOOLS_BASE_PATH, toolPath } from "@/lib/tools";

/**
 * Generated from the tool registry, so a new tool appears here the moment its
 * status becomes live. Planned tools are excluded — they have no page.
 */
export default function sitemap() {
  const staticPages = [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl(TOOLS_BASE_PATH), changeFrequency: "monthly", priority: 0.8 },
  ];

  const toolPages = LIVE_TOOLS.map((tool) => ({
    url: absoluteUrl(toolPath(tool.slug)),
    lastModified: tool.updated ? new Date(tool.updated) : undefined,
    changeFrequency: "monthly",
    // The flagship tool is the entry point most searches should land on.
    priority: tool.featured && tool.slug === LIVE_TOOLS[0].slug ? 0.9 : 0.8,
  }));

  return [...staticPages, ...toolPages];
}
