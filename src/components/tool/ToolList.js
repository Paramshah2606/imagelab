import Link from "next/link";
import ToolIcon from "@/components/brand/ToolIcon";
import { toolPath } from "@/lib/tools";

/**
 * Tools as a divided list rather than a card grid — it reads like an index,
 * scans faster, and doesn't pad every entry with a box.
 */
export default function ToolList({ tools }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {tools.map((tool) => {
        const planned = tool.status === "planned";

        const body = (
          <>
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg border border-line ${
                planned ? "text-subtle" : "text-ink transition-colors group-hover:border-ink"
              }`}
            >
              <ToolIcon name={tool.icon} className="size-4" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="font-medium text-ink">{tool.name}</span>
                {planned && (
                  <span className="rounded border border-line px-1.5 py-px text-[10px] font-medium uppercase tracking-wider text-subtle">
                    Soon
                  </span>
                )}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {tool.cardLead || tool.lead}
              </span>
            </span>
          </>
        );

        if (planned) {
          return (
            <li key={tool.slug} className="flex items-start gap-4 py-4 opacity-55">
              {body}
            </li>
          );
        }

        return (
          <li key={tool.slug}>
            <Link
              href={toolPath(tool.slug)}
              className="group flex items-start gap-4 py-4 transition-opacity hover:opacity-100"
            >
              {body}
              <svg
                className="mt-2 size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-ink"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 8h9.5M9 4.5 12.5 8 9 11.5" />
              </svg>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
