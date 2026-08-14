import { ImageResponse } from "next/og";
import { OgCard, OG_SIZE } from "@/lib/seo/og-template";
import { LIVE_TOOLS, getLiveTool } from "@/lib/tools";

export const alt = "ImageLab tool";
export const size = OG_SIZE;
export const contentType = "image/png";

// Mirrors the page's params so every tool card is generated at build time.
export function generateStaticParams() {
  return LIVE_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export default async function Image({ params }) {
  const { slug } = await params;
  const tool = getLiveTool(slug);

  return new ImageResponse(
    <OgCard
      eyebrow="Free browser tool"
      title={tool?.h1 || "Image tools"}
      subtitle={tool?.lead}
    />,
    size,
  );
}
