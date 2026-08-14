import Link from "next/link";
import { SITE } from "@/lib/site";

/**
 * Brand mark: two chevrons closing inward — compression, which is what the
 * site does.
 *
 * The tile uses the ink token so it inverts with the theme (black on light,
 * paper on dark) and the chevrons stay the accent purple, which keeps the
 * contrast high in both. Inline SVG, so it costs no request.
 */
export function LogoMark({ className = "size-7" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-ink" />
      <path
        d="M11 9.5 16 14l5-4.5M11 22.5 16 18l5 4.5"
        className="stroke-accent"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 rounded-lg font-semibold tracking-tight text-ink ${className}`}
    >
      <LogoMark />
      <span className="text-[17px]">{SITE.name}</span>
    </Link>
  );
}
