/**
 * JSON-LD builders.
 *
 * Everything here is generated from the same tool configuration that renders
 * the visible page, so the structured data can't describe content a visitor
 * can't see — which is both a Google requirement and the only way to keep it
 * accurate as tools change.
 */

import { SITE, absoluteUrl } from "@/lib/site";
import { toolPath } from "@/lib/tools";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${absoluteUrl("/")}#organization`,
    name: SITE.name,
    url: absoluteUrl("/"),
    description: SITE.description,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${absoluteUrl("/")}#website`,
    name: SITE.name,
    url: absoluteUrl("/"),
    description: SITE.description,
    publisher: { "@id": `${absoluteUrl("/")}#organization` },
    inLanguage: SITE.lang,
  };
}

export function breadcrumbSchema(crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, position) => ({
      "@type": "ListItem",
      position: position + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/**
 * A tool page describes a browser-based utility, so WebApplication is the
 * accurate type. The price is genuinely zero and there is genuinely no
 * sign-up, so the offer is a fair description rather than markup padding.
 */
export function toolApplicationSchema(tool) {
  const url = absoluteUrl(toolPath(tool.slug));

  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${url}#app`,
    name: tool.name,
    url,
    description: tool.description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any device with a modern web browser",
    browserRequirements: "Requires JavaScript. Works in Chrome, Edge, Firefox and Safari.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": `${absoluteUrl("/")}#organization` },
  };
}

/**
 * Only emitted when the page actually renders the FAQ, and the answers in the
 * markup are the same strings shown on screen.
 */
export function faqSchema(faq) {
  if (!faq?.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/** Assemble every schema a tool page should carry. */
export function toolPageSchemas(tool, crumbs) {
  return [
    toolApplicationSchema(tool),
    breadcrumbSchema(crumbs),
    faqSchema(tool.faq),
  ].filter(Boolean);
}
