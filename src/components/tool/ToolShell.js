"use client";

import UploadZone from "@/components/compressor/UploadZone";
import PrivacyNote from "./PrivacyNote";
import { formatBytes } from "@/lib/utils/format";

/**
 * The frame every single-image tool renders inside: toolbar, body, action
 * footer. Keeping it here means each tool only supplies its own settings and
 * result content, and they all look and behave the same.
 */

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="border-b border-critical-line bg-critical-soft px-4 py-3 text-sm text-critical"
    >
      {message}
    </p>
  );
}

/** Empty state: the drop zone is the whole tool. */
export function EmptyShell({ accept, onFile, error, busy }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <ErrorBanner message={error} />
      <UploadZone
        accept={accept}
        onFile={onFile}
        onHover={() => import("@/lib/image/client").then((m) => m.preloadEngine())}
      />
      <div className="border-t border-line px-4 py-2.5">
        {busy ? (
          <p className="text-center text-[13px] text-muted" aria-live="polite">
            Reading your image…
          </p>
        ) : (
          <PrivacyNote />
        )}
      </div>
    </div>
  );
}

export function DownloadButton({ onClick, disabled, bytes, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 rounded-lg bg-solid px-5 py-2.5 text-sm font-semibold text-solid-fg transition-colors hover:bg-solid-hover disabled:cursor-not-allowed disabled:opacity-35 sm:min-w-52"
    >
      <svg className="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 3v10m0 0-4-4m4 4 4-4" />
        <path d="M3.5 14.5V16a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
      </svg>
      {label || (bytes ? `Download ${formatBytes(bytes)}` : "Download")}
    </button>
  );
}

export default function ToolShell({
  fileName,
  onReset,
  error,
  result,
  settings,
  action,
  settingsWidth = "300px",
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <svg className="size-4 shrink-0 text-subtle" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 2.5h6l4 4v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
            <path d="M9 2.5v4h4" />
          </svg>
          <p className="truncate text-[13px] font-medium text-ink">{fileName}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="shrink-0 text-[13px] font-medium text-muted transition-colors hover:text-ink"
        >
          Replace
        </button>
      </div>

      <ErrorBanner message={error} />

      <div
        className="lg:grid"
        style={{ gridTemplateColumns: `minmax(0, 1fr) ${settingsWidth}` }}
      >
        {result}
        <div className="border-t border-line lg:border-l lg:border-t-0">{settings}</div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <PrivacyNote />
        {action}
      </div>
    </div>
  );
}
