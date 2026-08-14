"use client";

import { useMemo, useState } from "react";
import CropFrame from "./CropFrame";
import ToolShell, { EmptyShell, DownloadButton } from "@/components/tool/ToolShell";
import useImageJob from "@/lib/hooks/useImageJob";
import { formatBytes, formatDimensions } from "@/lib/utils/format";
import { MIME_LABELS } from "@/lib/utils/files";

const ENCODABLE = ["image/jpeg", "image/webp", "image/png"];
const FULL_CROP = { x: 0, y: 0, width: 1, height: 1 };

const RATIOS = [
  { label: "Free", value: 0 },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:2", value: 3 / 2 },
  { label: "16:9", value: 16 / 9 },
  { label: "9:16", value: 9 / 16 },
];

function resolveOutputType(selected, inputType) {
  if (selected !== "auto") return selected;
  return ENCODABLE.includes(inputType) ? inputType : "image/jpeg";
}

/** Largest crop of the requested ratio that fits, centred. */
function fitRatio(aspect, imageAspect) {
  if (!aspect) return FULL_CROP;
  let width = 1;
  let height = (width * imageAspect) / aspect;
  if (height > 1) {
    height = 1;
    width = (height * aspect) / imageAspect;
  }
  return { x: (1 - width) / 2, y: (1 - height) / 2, width, height };
}

export default function CropperTool({ config, toolSlug }) {
  const [crop, setCrop] = useState(FULL_CROP);
  const [aspect, setAspect] = useState(0);
  const [quality, setQuality] = useState(config.defaultQuality ?? 0.9);
  const [outputType, setOutputType] = useState(config.defaultOutput ?? "auto");
  const [source, setSource] = useState(null);

  const resolvedOutputType = resolveOutputType(outputType, source?.type);
  const imageAspect = source ? source.width / source.height : 1;

  // Fractions become source pixels here — the engine works in real pixels.
  const pixelCrop = useMemo(() => {
    if (!source) return null;
    return {
      x: Math.round(crop.x * source.width),
      y: Math.round(crop.y * source.height),
      width: Math.max(1, Math.round(crop.width * source.width)),
      height: Math.max(1, Math.round(crop.height * source.height)),
    };
  }, [crop, source]);

  const jobOptions = useMemo(
    () => ({
      outputType: resolvedOutputType,
      quality,
      mode: "crop",
      crop: pixelCrop,
    }),
    [resolvedOutputType, quality, pixelCrop],
  );

  const job = useImageJob({
    accept: config.accept,
    toolSlug,
    jobOptions,
    downloadSuffix: config.downloadSuffix || "cropped",
    ready: Boolean(pixelCrop),
  });

  const handleFile = async (file) => {
    setSource(null);
    setCrop(FULL_CROP);
    setAspect(0);
    await job.selectFile(file);
    try {
      const { readImageInfo } = await import("@/lib/image/client");
      const info = await readImageInfo(file);
      setSource({ ...info, type: file.type });
    } catch {
      // useImageJob surfaces the decode error.
    }
  };

  // Prefer the preset's own label ("16:9") over a bare decimal.
  const activeRatioLabel = (() => {
    if (!pixelCrop) return "—";
    const named = RATIOS.find((option) => option.value && option.value === aspect);
    if (named) return named.label;
    return (pixelCrop.width / pixelCrop.height).toFixed(2).replace(/\.00$/, "");
  })();

  const applyRatio = (value) => {
    setAspect(value);
    setCrop(fitRatio(value, imageAspect));
  };

  if (!job.file || !job.original?.width) {
    return (
      <EmptyShell accept={config.accept} onFile={handleFile} error={job.error} busy={job.busy} />
    );
  }

  return (
    <ToolShell
      fileName={job.original.name}
      onReset={() => {
        setSource(null);
        setCrop(FULL_CROP);
        setAspect(0);
        job.reset();
      }}
      error={job.error}
      result={
        <div className="min-w-0">
          <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
            {[
              {
                label: "Original",
                value: formatDimensions(job.original.width, job.original.height),
                sub: formatBytes(job.original.size),
              },
              {
                label: "Cropped",
                value: pixelCrop
                  ? formatDimensions(pixelCrop.width, pixelCrop.height)
                  : "—",
                sub: job.result?.size ? formatBytes(job.result.size) : " ",
              },
              {
                label: "Ratio",
                value: activeRatioLabel,
                sub: MIME_LABELS[resolvedOutputType] || "",
              },
            ].map((cell) => (
              <div key={cell.label} data-metric={cell.label.toLowerCase()} className="px-4 py-3 sm:px-5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">
                  {cell.label}
                </p>
                <p className="mt-1 text-lg font-medium text-ink tabular">{cell.value}</p>
                <p className="mt-0.5 text-xs text-subtle tabular">{cell.sub}</p>
              </div>
            ))}
          </div>

          {job.result?.largerThanOriginal && (
            <p className="border-b border-caution-line bg-caution-soft px-4 py-3 text-sm text-caution sm:px-5">
              <span className="font-medium">The cropped file is larger than your original.</span>{" "}
              Re-encoding an already-compressed image can do that. Lower the quality
              below if size matters more than fidelity.
            </p>
          )}

          {job.originalUrl && (
            <CropFrame
              url={job.originalUrl}
              crop={crop}
              onCropChange={setCrop}
              aspect={aspect}
              imageAspect={imageAspect}
            />
          )}
        </div>
      }
      settings={
        <div className="space-y-5 p-4 sm:p-5">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-subtle">
            Aspect ratio
          </h3>

          <div className="grid grid-cols-3 gap-1.5">
            {RATIOS.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={aspect === option.value}
                onClick={() => applyRatio(option.value)}
                className={`rounded-lg border px-2 py-1.5 text-[13px] font-medium transition-colors ${
                  aspect === option.value
                    ? "border-accent-line bg-accent-soft text-accent"
                    : "border-line text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setAspect(0);
              setCrop(FULL_CROP);
            }}
            className="text-[13px] font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink"
          >
            Reset to full image
          </button>

          <div className="border-t border-line pt-5">
            <p className="text-sm font-medium text-ink">Output format</p>
            <div
              role="radiogroup"
              aria-label="Output format"
              className="mt-2.5 grid gap-1 rounded-xl border border-line bg-sunken p-1"
              style={{
                gridTemplateColumns: `repeat(${config.outputFormats.length}, minmax(0, 1fr))`,
              }}
            >
              {config.outputFormats.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={value === outputType}
                  onClick={() => setOutputType(value)}
                  className={`rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors ${
                    value === outputType
                      ? "bg-surface text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {value === "auto" ? "Auto" : MIME_LABELS[value] || value}
                </button>
              ))}
            </div>
          </div>

          {resolvedOutputType !== "image/png" && (
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-ink">Quality</span>
                <span className="text-sm font-medium text-muted tabular">
                  {Math.round(quality * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="1"
                aria-label="Quality"
                value={Math.round(quality * 100)}
                onChange={(event) => setQuality(Number(event.target.value) / 100)}
                className="mt-2.5 w-full"
              />
            </div>
          )}
        </div>
      }
      action={
        <DownloadButton
          onClick={job.download}
          disabled={!job.result?.blob || job.busy}
          bytes={job.result?.size}
        />
      }
    />
  );
}
