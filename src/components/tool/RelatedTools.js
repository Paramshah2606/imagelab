import Link from "next/link";
import ToolIcon from "@/components/brand/ToolIcon";
import { toolPath } from "@/lib/tools";

export default function RelatedTools({ tools }) {
  if (!tools?.length) return null;

  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {tools.map((tool) => (
        <li key={tool.slug}>
          <Link
            href={toolPath(tool.slug)}
            className="group flex h-full flex-col rounded-lg border border-line p-4 transition-colors hover:border-line-strong hover:bg-sunken"
          >
            <ToolIcon name={tool.icon} className="size-4 text-subtle transition-colors group-hover:text-ink" />
            <span className="mt-3 font-medium text-ink">{tool.name}</span>
            <span className="mt-1 text-sm leading-relaxed text-muted">
              {tool.cardLead || tool.lead}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
