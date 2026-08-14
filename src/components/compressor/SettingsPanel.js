"use client";

import { useId, useState } from "react";
import { formatBytes, parseBytes } from "@/lib/utils/format";
import { MIME_LABELS } from "@/lib/utils/files";

const DIMENSION_OPTIONS = [
  { value: 0, label: "Keep original size" },
  { value: 2560, label: "Max 2560 px" },
  { value: 1920, label: "Max 1920 px" },
  { value: 1600, label: "Max 1600 px" },
  { value: 1280, label: "Max 1280 px" },
  { value: 1024, label: "Max 1024 px" },
  { value: 800, label: "Max 800 px" },
];

function formatLabel(value) {
  // Kept to one short word so the segmented control never wraps.
  if (value === "auto") return "Auto";
  return MIME_LABELS[value] || value;
}

function Field({ label, hint, htmlFor, children, action }) {
  // Groups of controls (a radiogroup) have no single input to label, so the
  // heading is rendered as plain text rather than a <label> pointing nowhere.
  const Label = htmlFor ? "label" : "span";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor} className="text-sm font-medium text-ink">
          {label}
        </Label>
        {action}
      </div>
      <div className="mt-2.5">{children}</div>
      {hint && <p className="mt-2 text-[13px] leading-relaxed text-subtle">{hint}</p>}
    </div>
  );
}

/** Segmented radio group — clearer than a <select> for two to four options. */
function Segmented({ name, value, options, onChange, disabled }) {
  return (
    <div
      role="radiogroup"
      aria-label={name}
      // Equal fixed columns rather than flex-wrap, so a fourth option can
      // never drop onto its own row in the narrow sidebar.
      className="grid gap-1 rounded-xl border border-line bg-sunken p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              isActive
                ? "bg-surface text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default function SettingsPanel({
  config,
  quality,
  onQualityChange,
  outputType,
  onOutputTypeChange,
  targetBytes,
  onTargetBytesChange,
  maxDimension,
  onMaxDimensionChange,
  resolvedOutputType,
  busy,
}) {
  const qualityId = useId();
  const targetId = useId();
  const dimensionId = useId();

  const isTargetMode = config.mode === "target";
  const lossless = resolvedOutputType === "image/png";

  // The target input is free text so people can type "100kb" or "1.5 MB".
  // It keeps its own draft value while being edited, and re-syncs during
  // render whenever the committed target changes from outside (a preset chip).
  const [targetText, setTargetText] = useState(() =>
    String(Math.round((targetBytes || 0) / 1000)),
  );
  const [syncedTarget, setSyncedTarget] = useState(targetBytes);

  if (targetBytes !== syncedTarget) {
    setSyncedTarget(targetBytes);
    setTargetText(String(Math.round((targetBytes || 0) / 1000)));
  }

  const commitTarget = (raw) => {
    const parsed = parseBytes(raw);
    if (parsed && parsed >= 1000) onTargetBytesChange(parsed);
    else setTargetText(String(Math.round(targetBytes / 1000)));
  };

  return (
    // Borderless: this sits inside the tool shell, which owns the frame.
    <div className="space-y-5 p-4 sm:p-5">
      <h3 className="text-[11px] font-medium uppercase tracking-wider text-subtle">
        Settings
      </h3>

      {isTargetMode ? (
        <Field
          label="Target file size"
          htmlFor={targetId}
          hint="You get the best quality that fits under this."
        >
          <div className="flex items-center gap-2">
            <input
              id={targetId}
              type="text"
              inputMode="decimal"
              value={targetText}
              disabled={busy}
              onChange={(event) => setTargetText(event.target.value)}
              onBlur={(event) => commitTarget(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitTarget(event.currentTarget.value);
                }
              }}
              className="w-28 rounded-lg border border-line bg-sunken px-3 py-2 text-sm text-ink tabular disabled:opacity-50"
            />
            <span className="text-sm text-muted">KB</span>
          </div>

          {config.presetTargets?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {config.presetTargets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={busy}
                  onClick={() => onTargetBytesChange(preset)}
                  aria-pressed={targetBytes === preset}
                  className={`rounded-lg border px-2.5 py-1 text-[13px] font-medium transition-colors disabled:opacity-50 ${
                    targetBytes === preset
                      ? "border-accent-line bg-accent-soft text-accent"
                      : "border-line text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {formatBytes(preset)}
                </button>
              ))}
            </div>
          )}
        </Field>
      ) : (
        <Field
          label="Quality"
          htmlFor={qualityId}
          action={
            <span className="text-sm font-medium text-muted tabular">
              {lossless ? "—" : `${Math.round(quality * 100)}%`}
            </span>
          }
          hint={
            lossless
              ? "PNG is lossless — switch to WebP to use this."
              : "75% is the sweet spot for photos."
          }
        >
          <input
            id={qualityId}
            type="range"
            min="10"
            max="100"
            step="1"
            value={Math.round(quality * 100)}
            disabled={lossless || busy}
            onChange={(event) => onQualityChange(Number(event.target.value) / 100)}
            className="w-full"
            aria-valuetext={`${Math.round(quality * 100)} percent`}
          />
        </Field>
      )}

      {config.outputFormats?.length > 1 && (
        <Field
          label="Output format"
          hint={
            config.outputFormats.includes("auto")
              ? "Auto keeps your format. WebP is the smallest."
              : undefined
          }
        >
          <Segmented
            name="Output format"
            value={outputType}
            disabled={busy}
            onChange={onOutputTypeChange}
            options={config.outputFormats.map((value) => ({
              value,
              label: formatLabel(value),
            }))}
          />
        </Field>
      )}

      {config.allowResize && (
        <Field
          label="Dimensions"
          htmlFor={dimensionId}
          hint="Often saves more than quality does."
        >
          <select
            id={dimensionId}
            value={maxDimension}
            disabled={busy}
            onChange={(event) => onMaxDimensionChange(Number(event.target.value))}
            className="w-full rounded-lg border border-line bg-sunken px-3 py-2 text-sm text-ink disabled:opacity-50"
          >
            {DIMENSION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      )}
    </div>
  );
}
