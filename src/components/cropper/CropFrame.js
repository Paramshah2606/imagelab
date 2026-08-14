"use client";

import { useCallback, useRef } from "react";

/* eslint-disable @next/next/no-img-element -- blob URL, which next/image
   cannot optimise and must not try to fetch. */

const HANDLES = [
  { key: "nw", x: 0, y: 0, className: "left-0 top-0 cursor-nwse-resize" },
  { key: "ne", x: 1, y: 0, className: "right-0 top-0 cursor-nesw-resize" },
  { key: "sw", x: 0, y: 1, className: "bottom-0 left-0 cursor-nesw-resize" },
  { key: "se", x: 1, y: 1, className: "bottom-0 right-0 cursor-nwse-resize" },
];

const MIN_SIZE = 0.02;
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * Interactive crop region.
 *
 * The rectangle is stored as fractions of the image rather than pixels, so it
 * survives the preview being laid out at any size and converts cleanly to
 * source pixels for the engine.
 */
export default function CropFrame({ url, crop, onCropChange, aspect, imageAspect }) {
  const frameRef = useRef(null);
  const dragRef = useRef(null);

  const toFraction = useCallback((event) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect?.width) return null;
    return {
      x: clamp01((event.clientX - rect.left) / rect.width),
      y: clamp01((event.clientY - rect.top) / rect.height),
    };
  }, []);

  /** Height fraction that yields the requested pixel aspect for a given width. */
  const heightFor = useCallback(
    (widthFraction) => (aspect ? (widthFraction * imageAspect) / aspect : null),
    [aspect, imageAspect],
  );

  const onPointerDown = (event, mode, handle) => {
    event.preventDefault();
    event.stopPropagation();
    const point = toFraction(event);
    if (!point) return;
    dragRef.current = { mode, handle, start: point, origin: { ...crop } };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const point = toFraction(event);
    if (!point) return;

    const dx = point.x - drag.start.x;
    const dy = point.y - drag.start.y;
    const o = drag.origin;

    if (drag.mode === "move") {
      onCropChange({
        ...o,
        x: clamp01(Math.min(o.x + dx, 1 - o.width)),
        y: clamp01(Math.min(o.y + dy, 1 - o.height)),
      });
      return;
    }

    const right = o.x + o.width;
    const bottom = o.y + o.height;

    let x = o.x;
    let y = o.y;
    let width = o.width;
    let height = o.height;

    if (drag.handle.x === 0) {
      x = clamp01(Math.min(o.x + dx, right - MIN_SIZE));
      width = right - x;
    } else {
      width = Math.max(MIN_SIZE, Math.min(1 - o.x, o.width + dx));
    }

    if (aspect) {
      // Width leads; height follows so the ratio always holds.
      height = heightFor(width);
      if (drag.handle.y === 0) {
        y = clamp01(Math.min(bottom - height, 1 - height));
      }
      if (y + height > 1) {
        height = 1 - y;
        width = (height * aspect) / imageAspect;
        if (drag.handle.x === 0) x = right - width;
      }
    } else if (drag.handle.y === 0) {
      y = clamp01(Math.min(o.y + dy, bottom - MIN_SIZE));
      height = bottom - y;
    } else {
      height = Math.max(MIN_SIZE, Math.min(1 - o.y, o.height + dy));
    }

    onCropChange({ x, y, width, height });
  };

  const endDrag = (event) => {
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const style = {
    left: `${crop.x * 100}%`,
    top: `${crop.y * 100}%`,
    width: `${crop.width * 100}%`,
    height: `${crop.height * 100}%`,
  };

  return (
    /* A fixed-height stage, so the image is drawn as large as the viewport
       allows regardless of its shape. Tall images would otherwise be squeezed
       into a fraction of the available height. */
    /* overflow-hidden is load-bearing: the crop mask is a huge spread
       box-shadow, and without clipping it dims the entire page — sidebar,
       toolbar and footer included. */
    <div
      className="flex items-center justify-center overflow-hidden bg-sunken p-3 sm:p-5"
      style={{ height: "min(62vh, 38rem)" }}
    >
      <div ref={frameRef} className="relative inline-block max-w-full select-none leading-none">
        <img
          src={url}
          alt="Drag the handles to choose the area to keep"
          draggable="false"
          // Bounded explicitly rather than by a percentage: the wrapper is
          // shrink-to-fit, so a percentage height would have nothing to resolve
          // against and the crop overlay would drift out of alignment.
          className="block max-w-full"
          style={{ maxHeight: "calc(min(62vh, 38rem) - 2.5rem)" }}
        />

        <div
          role="group"
          aria-label="Crop region"
          onPointerDown={(event) => onPointerDown(event, "move")}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={style}
          className="absolute cursor-move touch-none shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] outline outline-2 -outline-offset-1 outline-white"
        >
          {/* Rule-of-thirds guides. */}
          <span aria-hidden="true" className="absolute inset-x-0 top-1/3 border-t border-white/35" />
          <span aria-hidden="true" className="absolute inset-x-0 top-2/3 border-t border-white/35" />
          <span aria-hidden="true" className="absolute inset-y-0 left-1/3 border-l border-white/35" />
          <span aria-hidden="true" className="absolute inset-y-0 left-2/3 border-l border-white/35" />

          {HANDLES.map((handle) => (
            <span
              key={handle.key}
              onPointerDown={(event) => onPointerDown(event, "resize", handle)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`absolute size-4 touch-none rounded-sm border-2 border-white bg-black/40 ${handle.className}`}
              style={{ margin: "-8px" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
