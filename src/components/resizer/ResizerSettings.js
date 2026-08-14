"use client";

import { useId } from "react";
import { MIME_LABELS } from "@/lib/utils/files";

const SCALES = [75, 50, 25];

function formatLabel(value) {
  if (value === "auto") return "Auto";
  return MIME_LABELS[value] || value;
}

function NumberField({ label, value, onChange, id }) {
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="text-[11px] font-medium uppercase tracking-wider text-subtle">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min="1"
        max="20000"
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-line bg-sunken px-3 py-2 text-sm text-ink tabular"
      />
    </div>
  );
}

export default function ResizerSettings({
  config,
  width,
  height,
  onWidthChange,
  onHeightChange,
  locked,
  onLockedChange,
  onScale,
  onPreset,
  outputType,
  onOutputTypeChange,
  quality,
  onQualityChange,
  resolvedOutputType,
  original,
  upscaling,
}) {
  const widthId = useId();
  const heightId = useId();
  const qualityId = useId();
  const lossless = resolvedOutputType === "image/png";

  return (
    <div className="space-y-5 p-4 sm:p-5">
      <h3 className="text-[11px] font-medium uppercase tracking-wider text-subtle">
        Size
      </h3>

      <div>
        <div className="flex items-end gap-2">
          <NumberField id={widthId} label="Width" value={width} onChange={onWidthChange} />
          <button
            type="button"
            onClick={() => onLockedChange(!locked)}
            aria-pressed={locked}
            title={locked ? "Aspect ratio locked" : "Aspect ratio unlocked"}
            className={`mb-1 flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              locked
                ? "border-accent-line bg-accent-soft text-accent"
                : "border-line text-subtle hover:text-ink"
            }`}
          >
            <span className="sr-only">
              {locked ? "Unlock aspect ratio" : "Lock aspect ratio"}
            </span>
            {locked ? (
              <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3.5" y="7" width="9" height="6" rx="1.5" />
                <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
              </svg>
            ) : (
              <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3.5" y="7" width="9" height="6" rx="1.5" />
                <path d="M5.5 7V5a2.5 2.5 0 0 1 4.9-.6" />
              </svg>
            )}
          </button>
          <NumberField id={heightId} label="Height" value={height} onChange={onHeightChange} />
        </div>

        <p className="mt-2 text-[13px] text-subtle">
          {locked ? "Ratio locked to the original." : "Ratio free — the image will stretch."}
        </p>
      </div>

      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">Scale</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SCALES.map((percent) => (
            <button
              key={percent}
              type="button"
              onClick={() => onScale(percent)}
              className="rounded-lg border border-line px-2.5 py-1 text-[13px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              {percent}%
            </button>
          ))}
          <button
            type="button"
            onClick={() => onScale(100)}
            className="rounded-lg border border-line px-2.5 py-1 text-[13px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            Reset
          </button>
        </div>
      </div>

      {config.presets?.length > 0 && (
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">
            Common sizes
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {config.presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onPreset(preset)}
                title={preset.note}
                className={`rounded-lg border px-2.5 py-1 text-[13px] font-medium transition-colors ${
                  Number(width) === preset.width && Number(height) === preset.height
                    ? "border-accent-line bg-accent-soft text-accent"
                    : "border-line text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {upscaling && (
        <p className="rounded-lg border border-caution-line bg-caution-soft px-3 py-2 text-[13px] text-caution">
          Larger than the original ({original.width} × {original.height}). Enlarging
          can&rsquo;t add detail that isn&rsquo;t there, so it will look soft.
        </p>
      )}

      <div className="border-t border-line pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={qualityId} className="text-sm font-medium text-ink">
            Quality
          </label>
          <span className="text-sm font-medium text-muted tabular">
            {lossless ? "—" : `${Math.round(quality * 100)}%`}
          </span>
        </div>
        <input
          id={qualityId}
          type="range"
          min="10"
          max="100"
          step="1"
          value={Math.round(quality * 100)}
          disabled={lossless}
          onChange={(event) => onQualityChange(Number(event.target.value) / 100)}
          className="mt-2.5 w-full"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-ink">Output format</p>
        <div
          role="radiogroup"
          aria-label="Output format"
          className="mt-2.5 grid gap-1 rounded-xl border border-line bg-sunken p-1"
          style={{ gridTemplateColumns: `repeat(${config.outputFormats.length}, minmax(0, 1fr))` }}
        >
          {config.outputFormats.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === outputType}
              onClick={() => onOutputTypeChange(value)}
              className={`rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors ${
                value === outputType ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {formatLabel(value)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
