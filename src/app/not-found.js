import Link from "next/link";
import Container from "@/components/layout/Container";
import ToolList from "@/components/tool/ToolList";
import { LIVE_TOOLS } from "@/lib/tools";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Container as="main" className="py-20 pb-24 sm:py-28">
      <p className="text-[13px] font-medium uppercase tracking-wider text-subtle">404</p>
      <h1 className="mt-4 max-w-lg text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
        We couldn&rsquo;t find that page
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
        The link may be out of date, or the tool may still be in development.
        Here&rsquo;s what&rsquo;s ready today.
      </p>

      <div className="mt-12">
        <ToolList tools={LIVE_TOOLS} />
      </div>

      <Link
        href="/"
        className="mt-8 inline-block text-sm font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink"
      >
        Back to the homepage
      </Link>
    </Container>
  );
}
