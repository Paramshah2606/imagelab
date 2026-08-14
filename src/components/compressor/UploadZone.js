"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { MIME_LABELS, firstImageFrom } from "@/lib/utils/files";

/**
 * The whole zone is a <label> bound to a visually-hidden file input, so it is
 * keyboard reachable and works with Enter/Space without custom key handling.
 */
export default function UploadZone({ accept, onFile, onHover }) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);

  const acceptLabel = accept.map((type) => MIME_LABELS[type] || type).join(" · ");

  const handleFiles = useCallback(
    (list) => {
      const file = firstImageFrom(list);
      if (file) onFile(file);
    },
    [onFile],
  );

  // Screenshot tools put images straight on the clipboard, which makes paste
  // the fastest path for the most common case.
  useEffect(() => {
    const onPaste = (event) => {
      const file = firstImageFrom(event.clipboardData?.files);
      if (file) {
        event.preventDefault();
        onFile(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [onFile]);

  return (
    <label
      htmlFor={inputId}
      onDragEnter={(e) => {
        e.preventDefault();
        dragDepth.current += 1;
        setIsDragging(true);
        onHover?.();
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => {
        e.preventDefault();
        dragDepth.current -= 1;
        if (dragDepth.current <= 0) setIsDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        dragDepth.current = 0;
        setIsDragging(false);
        handleFiles(e.dataTransfer?.files);
      }}
      onMouseEnter={onHover}
      // The tool shell owns the frame, so the zone itself is a plain body area
      // with an inset dashed outline as the drop affordance.
      className={`flex cursor-pointer flex-col items-center justify-center px-6 py-14 text-center outline-2 -outline-offset-[10px] outline-dashed transition-colors sm:py-20 has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-accent ${
        isDragging
          ? "bg-accent-soft outline-accent"
          : "bg-surface outline-line-strong hover:bg-sunken"
      }`}
    >
      <input
        id={inputId}
        type="file"
        accept={accept.join(",")}
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <svg
        className={`size-7 transition-colors ${isDragging ? "text-accent" : "text-subtle"}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 15.5V3.5m0 0L8 7.5m4-4 4 4" />
        <path d="M3.5 14.5v3a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-3" />
      </svg>

      <span className="mt-4 text-xl font-semibold tracking-tight text-ink">
        Drop an image here
      </span>
      <span className="mt-1.5 text-sm text-muted">
        or <span className="underline underline-offset-4">choose a file</span>, or paste
      </span>
      <span className="mt-5 text-xs text-subtle">{acceptLabel} · up to 50 MB</span>
    </label>
  );
}
