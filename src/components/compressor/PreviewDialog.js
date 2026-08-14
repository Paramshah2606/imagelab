"use client";

import { useEffect, useRef } from "react";
import { formatBytes, formatDimensions } from "@/lib/utils/format";

/* eslint-disable @next/next/no-img-element -- blob URLs, which next/image
   cannot optimise and must not try to fetch. */

/**
 * Full-size viewer so quality can be judged without downloading first.
 *
 * Uses a native <dialog> for focus trapping and Escape handling, and lets you
 * flip between the two versions in place — the only way to actually see what
 * compression cost you is to compare the same pixels at the same size.
 */
export default function PreviewDialog({ open, view, onViewChange, original, originalUrl, result, resultUrl, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const showingResult = view === "result" && resultUrl;
  const url = showingResult ? resultUrl : originalUrl;
  const size = showingResult ? result?.size : original.size;
  const width = showingResult ? result?.width : original.width;
  const height = showingResult ? result?.height : original.height;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        // Clicking the backdrop (the dialog element itself) closes it.
        if (event.target === ref.current) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[min(96vw,1100px)] rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div
          role="radiogroup"
          aria-label="Which version to view"
          className="flex gap-1 rounded-lg border border-line bg-sunken p-1"
        >
          {[
            { key: "original", label: "Original" },
            { key: "result", label: "Compressed" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={view === option.key}
              disabled={option.key === "result" && !resultUrl}
              onClick={() => onViewChange(option.key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-40 ${
                view === option.key ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={url || undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:text-ink sm:block"
          >
            Open in new tab
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex size-8 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:text-ink"
          >
            <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>
      </div>

      <div className="checkerboard flex max-h-[70dvh] items-center justify-center overflow-auto p-2">
        {url && (
          <img
            src={url}
            alt={
              showingResult
                ? "Compressed image at full size"
                : "Original image at full size"
            }
            className="max-h-[68dvh] w-auto object-contain"
          />
        )}
      </div>

      <p className="border-t border-line px-4 py-3 text-sm text-muted tabular">
        {formatBytes(size)} · {formatDimensions(width, height)}
      </p>
    </dialog>
  );
}
