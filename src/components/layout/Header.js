import Link from "next/link";
import Container from "./Container";
import Logo from "@/components/brand/Logo";
import ThemeToggle from "./ThemeToggle";
import { LIVE_TOOLS, TOOLS_BASE_PATH, toolPath } from "@/lib/tools";

/**
 * The nav uses <details>/<summary> on mobile rather than React state, so the
 * site chrome ships no client JavaScript beyond the theme toggle.
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
      <Container>
        <div className="flex h-14 items-center justify-between gap-4 sm:h-16">
          <Logo />

          <div className="flex items-center gap-2">
            <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
              {LIVE_TOOLS.slice(0, 3).map((tool) => (
                <Link
                  key={tool.slug}
                  href={toolPath(tool.slug)}
                  className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-sunken hover:text-ink"
                >
                  {tool.navLabel}
                </Link>
              ))}
              <Link
                href={TOOLS_BASE_PATH}
                className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-sunken hover:text-ink"
              >
                All tools
              </Link>
            </nav>

            <ThemeToggle />

            <details className="group relative lg:hidden [&_summary::-webkit-details-marker]:hidden">
              <summary
                className="flex size-9 cursor-pointer list-none items-center justify-center rounded-lg border border-line text-muted"
                aria-label="Menu"
              >
                <svg className="size-[18px] group-open:hidden" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 6h14M3 10h14M3 14h14" />
                </svg>
                <svg className="hidden size-[18px] group-open:block" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </summary>

              <nav
                aria-label="Mobile"
                className="absolute right-0 top-11 w-56 rounded-xl border border-line bg-raised p-1.5 shadow-lg"
              >
                {LIVE_TOOLS.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={toolPath(tool.slug)}
                    className="block rounded-lg px-3 py-2.5 text-sm text-muted hover:bg-sunken hover:text-ink"
                  >
                    {tool.navLabel}
                  </Link>
                ))}
                <div className="my-1 border-t border-line" />
                <Link
                  href={TOOLS_BASE_PATH}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-sunken"
                >
                  All tools
                </Link>
              </nav>
            </details>
          </div>
        </div>
      </Container>
    </header>
  );
}
