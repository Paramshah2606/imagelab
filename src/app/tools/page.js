import Container from "@/components/layout/Container";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import ToolList from "@/components/tool/ToolList";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/structured-data";
import { ALL_TOOLS, TOOLS_BASE_PATH } from "@/lib/tools";

export const metadata = buildMetadata({
  title: "All Image Tools",
  description:
    "Every ImageLab tool in one place — compression, resizing and format conversion, all running in your browser.",
  path: TOOLS_BASE_PATH,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Tools", path: TOOLS_BASE_PATH },
];

export default function ToolsIndexPage() {
  return (
    <>
      <JsonLd schema={breadcrumbSchema(crumbs)} />

      <Container as="main" className="py-8 pb-20 sm:py-10">
        <Breadcrumbs crumbs={crumbs} />

        <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          All tools
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
          Every one runs in your browser. Nothing is uploaded, ever.
        </p>

        <div className="mt-12">
          <ToolList tools={ALL_TOOLS} />
        </div>
      </Container>
    </>
  );
}
