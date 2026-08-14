import { notFound } from "next/navigation";
import ToolPage from "@/components/tool/ToolPage";
import { buildToolMetadata } from "@/lib/seo/metadata";
import { LIVE_TOOLS, getLiveTool } from "@/lib/tools";

/**
 * Every tool page in the site renders through this one route. Only tools
 * marked live get a URL — planned tools return 404 rather than shipping an
 * empty page that a crawler could index.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return LIVE_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tool = getLiveTool(slug);

  if (!tool) return { title: "Tool not found", robots: { index: false } };

  return buildToolMetadata(tool);
}

export default async function Page({ params }) {
  const { slug } = await params;
  const tool = getLiveTool(slug);

  if (!tool) notFound();

  return <ToolPage tool={tool} />;
}
