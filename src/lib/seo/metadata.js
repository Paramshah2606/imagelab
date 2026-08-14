/**
 * Reusable metadata builder.
 *
 * Every page's title, description, canonical URL and social metadata comes
 * through here so they can't drift apart. Titles and descriptions are written
 * by hand in each tool's configuration — this only assembles them, it never
 * fabricates copy by substituting a keyword into a template.
 */

import { SITE, absoluteUrl } from "@/lib/site";
import { toolPath } from "@/lib/tools";

const TITLE_SUFFIX = ` | ${SITE.name}`;

/**
 * Search engines truncate around 60 characters. Rather than cutting a title
 * mid-word, drop the brand suffix when the page's own title needs the room —
 * the page title carries more search value than the brand does.
 */
function composeTitle(title) {
  if (!title) return SITE.name;
  const withBrand = `${title}${TITLE_SUFFIX}`;
  return withBrand.length <= 62 ? withBrand : title;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  index = true,
  type = "website",
  ogTitle,
  ogDescription,
}) {
  const canonical = absoluteUrl(path);
  const resolvedTitle = composeTitle(title);

  return {
    title: { absolute: resolvedTitle },
    description,
    alternates: {
      canonical,
    },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: true },
    openGraph: {
      type,
      url: canonical,
      siteName: SITE.name,
      locale: SITE.locale,
      title: ogTitle || title || SITE.name,
      description: ogDescription || description,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle || title || SITE.name,
      description: ogDescription || description,
    },
  };
}

/** Metadata for a tool page, derived entirely from its configuration. */
export function buildToolMetadata(tool) {
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: toolPath(tool.slug),
    ogTitle: tool.h1,
    ogDescription: tool.lead,
  });
}
