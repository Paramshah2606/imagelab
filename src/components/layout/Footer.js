import Link from "next/link";
import Container from "./Container";
import { LogoMark } from "@/components/brand/Logo";
import { SITE } from "@/lib/site";
import { LIVE_TOOLS, TOOLS_BASE_PATH, toolPath } from "@/lib/tools";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <Container>
        <div className="flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-6" />
            <span className="text-sm font-semibold tracking-tight text-ink">
              {SITE.name}
            </span>
            <span className="text-sm text-subtle">· processed in your browser</span>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {LIVE_TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={toolPath(tool.slug)}
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                {tool.navLabel}
              </Link>
            ))}
            <Link
              href={TOOLS_BASE_PATH}
              className="text-sm text-muted transition-colors hover:text-ink"
            >
              All tools
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
