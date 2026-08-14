"use client";

import { useCallback, useRef, useState } from "react";

/* eslint-disable @next/next/no-img-element -- blob URLs, which next/image
   cannot optimise and must not try to fetch. */

/**
 * Before/after wipe.
 *
 * Two side-by-side thumbnails can't show whether compression cost you
 * anything — the eye can't hold that much detail across a gap. Overlaying the
 * two and letting the user drag the seam puts the same pixels in the same
 * place, which is the only comparison that actually answers the question.
 */
export default function CompareSlider({
  beforeUrl,
  afterUrl,
  checkered,
  busy,
  onExpand,
}) {
  const [position, setPosition] = useState(50);
  const frameRef = useRef(null);
  const draggingRef = useRef(false);

  const moveTo = useCallback((clientX) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, next)));
  }, []);

  const onPointerDown = (event) => {
    // Ignore the expand button and anything else layered on top.
    if (event.target.closest("[data-no-drag]")) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };

  const onPointerMove = (event) => {
    if (!draggingRef.current) return;
    moveTo(event.clientX);
  };

  const endDrag = (event) => {
    draggingRef.current = false;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const onKeyDown = (event) => {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === "ArrowLeft") setPosition((p) => Math.max(0, p - step));
    else if (event.key === "ArrowRight") setPosition((p) => Math.min(100, p + step));
    else if (event.key === "Home") setPosition(0);
    else if (event.key === "End") setPosition(100);
    else return;
    event.preventDefault();
  };

  const ready = beforeUrl && afterUrl;

  return (
    <div
      ref={frameRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      // Capped in vh as well as by ratio so a wide window doesn't produce a
      // preview taller than the screen.
      className={`relative aspect-4/3 max-h-[min(58vh,30rem)] w-full touch-none select-none overflow-hidden border-b border-line sm:aspect-video ${
        checkered ? "checkerboard" : "bg-sunken"
      } ${ready ? "cursor-ew-resize" : ""}`}
    >
      {beforeUrl && (
        <img
          src={beforeUrl}
          alt="Original, before compression"
          draggable="false"
          className="absolute inset-0 size-full object-contain"
        />
      )}

      {afterUrl && (
        <img
          src={afterUrl}
          alt="Result, after compression"
          draggable="false"
          className={`absolute inset-0 size-full object-contain transition-opacity ${
            busy ? "opacity-0" : ""
          }`}
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        />
      )}

      {/* Corner labels tell you which half is which without a legend. */}
      {ready && (
        <>
          <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-ink/75 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-bg">
            Before
          </span>
          <span className="pointer-events-none absolute right-2 top-2 rounded-md bg-ink/75 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-bg">
            After
          </span>
        </>
      )}

      {ready && (
        <div
          className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
          style={{ left: `${position}%` }}
        >
          <button
            type="button"
            role="slider"
            aria-label="Compare before and after"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            aria-valuetext={`${Math.round(position)}% showing the compressed version`}
            onKeyDown={onKeyDown}
            className="pointer-events-auto absolute top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white text-black shadow-md"
          >
            <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6.5 4 3 8l3.5 4M9.5 4 13 8l-3.5 4" />
            </svg>
          </button>
        </div>
      )}

      {busy && (
        <span className="absolute inset-0 flex items-center justify-center bg-bg/40">
          <svg className="size-5 animate-spin text-ink" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
            <path d="M14.5 8A6.5 6.5 0 0 0 8 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      )}

      {ready && (
        <button
          type="button"
          data-no-drag
          onClick={onExpand}
          className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-lg border border-line bg-surface/90 px-2.5 py-1.5 text-[12px] font-medium text-muted backdrop-blur transition-colors hover:text-ink"
        >
          <svg className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />
          </svg>
          Full size
        </button>
      )}
    </div>
  );
}
