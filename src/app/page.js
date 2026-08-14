import Link from "next/link";
import Container from "@/components/layout/Container";
import ToolList from "@/components/tool/ToolList";
import { buildMetadata } from "@/lib/seo/metadata";
import { ALL_TOOLS, LIVE_TOOLS, TOOLS_BASE_PATH, toolPath } from "@/lib/tools";

export const metadata = buildMetadata({
  title: "Free Image Tools That Run in Your Browser",
  description:
    "Compress, resize and convert images without uploading them. ImageLab works on your own device — free, fast, no account.",
  path: "/",
});

const FACTS = [
  ["Nothing uploaded", "Files are read and written by your browser."],
  ["No waiting", "No upload, no queue, no round trip."],
  ["No account", "No limits, no watermarks, no sign-up."],
];

export default function HomePage() {
  const flagship = LIVE_TOOLS[0];

  return (
    <main>
      <Container className="pt-16 pb-14 sm:pt-20 sm:pb-16">
        <h1 className="max-w-3xl text-[2.5rem] font-semibold leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-7xl">
          Image tools that never see your files.
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          Compress, resize and convert in your browser. Your images stay on your
          device — there is nothing to upload and nothing to wait for.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={toolPath(flagship.slug)}
            className="rounded-lg bg-solid px-5 py-3 text-sm font-semibold text-solid-fg transition-colors hover:bg-solid-hover"
          >
            Compress an image
          </Link>
          <Link
            href={TOOLS_BASE_PATH}
            className="text-sm font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink"
          >
            Browse all tools
          </Link>
        </div>
      </Container>

      <Container>
        <dl className="grid divide-y divide-line rounded-xl border border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {FACTS.map(([term, description]) => (
            <div key={term} className="px-5 py-4">
              <dt className="text-sm font-medium text-ink">{term}</dt>
              <dd className="mt-0.5 text-sm text-muted">{description}</dd>
            </div>
          ))}
        </dl>
      </Container>

      <Container className="py-16 sm:py-20">
        <div className="flex items-baseline justify-between gap-4 pb-4">
          <h2 className="text-[13px] font-medium uppercase tracking-wider text-subtle">
            Tools
          </h2>
          <span className="text-[13px] text-subtle tabular">
            {LIVE_TOOLS.length} available
          </span>
        </div>

        <ToolList tools={ALL_TOOLS} />
      </Container>
    </main>
  );
}
