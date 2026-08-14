"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import UploadZone from "./UploadZone";
import SettingsPanel from "./SettingsPanel";
import ResultPanel from "./ResultPanel";
import PrivacyNote from "@/components/tool/PrivacyNote";
import { downloadBlob, validateFile, EXTENSIONS } from "@/lib/utils/files";
import { suffixFilename, reductionPercent, formatBytes } from "@/lib/utils/format";
import {
  EVENTS,
  durationBucket,
  reductionBucket,
  sizeBucket,
  track,
} from "@/lib/analytics";

const ENCODABLE = ["image/jpeg", "image/webp", "image/png"];

/** Re-compress this long after the last settings change. */
const SETTLE_MS = 220;

function resolveOutputType(selected, inputType) {
  if (selected !== "auto") return selected;
  return ENCODABLE.includes(inputType) ? inputType : "image/jpeg";
}

export default function CompressorTool({ config, toolSlug }) {
  const [file, setFile] = useState(null);
  const [original, setOriginal] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const [quality, setQuality] = useState(config.defaultQuality ?? 0.75);
  const [outputType, setOutputType] = useState(config.defaultOutput ?? "auto");
  const [targetBytes, setTargetBytes] = useState(config.defaultTargetBytes ?? 100000);
  const [maxDimension, setMaxDimension] = useState(0);

  // Guards against a slow job overwriting the result of a newer one.
  const jobRef = useRef(0);
  const hasResultRef = useRef(false);

  useEffect(() => {
    track(EVENTS.TOOL_OPENED, { tool: toolSlug, mode: config.mode });
  }, [toolSlug, config.mode]);

  const resolvedOutputType = useMemo(
    () => resolveOutputType(outputType, file?.type),
    [outputType, file?.type],
  );

  /* --- object URLs ---
     Derived from their source rather than stored, with the effect doing only
     what effects are for: releasing the handle when it goes out of use. */

  const resultBlob = result?.blob ?? null;

  const originalUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  const resultUrl = useMemo(
    () => (resultBlob ? URL.createObjectURL(resultBlob) : null),
    [resultBlob],
  );

  useEffect(
    () => () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
    },
    [originalUrl],
  );

  useEffect(
    () => () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    },
    [resultUrl],
  );

  /* --- file selection --- */

  const reset = useCallback(() => {
    jobRef.current += 1;
    hasResultRef.current = false;
    setFile(null);
    setOriginal(null);
    setResult(null);
    setError(null);
    setBusy(false);
  }, []);

  const handleFile = useCallback(
    async (selected) => {
      const validation = validateFile(selected, config.accept);
      if (!validation.ok) {
        setError(validation.message);
        track(EVENTS.PROCESSING_FAILED, { tool: toolSlug, reason: validation.code });
        return;
      }

      jobRef.current += 1;
      hasResultRef.current = false;
      setError(null);
      setResult(null);
      setOriginal(null);
      setBusy(true);
      setFile(selected);

      track(EVENTS.FILE_SELECTED, {
        tool: toolSlug,
        inputFormat: selected.type,
        sizeBucket: sizeBucket(selected.size),
      });

      try {
        const { readImageInfo } = await import("@/lib/image/client");
        const info = await readImageInfo(selected);
        setOriginal({ ...info, name: selected.name });
      } catch (readError) {
        setError(readError?.message || "That image couldn’t be read.");
        setBusy(false);
        setFile(null);
        track(EVENTS.PROCESSING_FAILED, { tool: toolSlug, reason: "decode" });
      }
    },
    [config.accept, toolSlug],
  );

  /* --- compression, re-run whenever the inputs change --- */

  useEffect(() => {
    if (!file || !original?.width) return undefined;

    const jobId = ++jobRef.current;
    const delay = hasResultRef.current ? SETTLE_MS : 0;

    const timer = setTimeout(async () => {
      setBusy(true);
      setError(null);

      const startedAt = performance.now();
      track(EVENTS.PROCESSING_STARTED, {
        tool: toolSlug,
        mode: config.mode,
        inputFormat: file.type,
        outputFormat: resolvedOutputType,
      });

      try {
        const { runCompression } = await import("@/lib/image/client");
        const output = await runCompression(file, {
          outputType: resolvedOutputType,
          quality,
          mode: config.mode,
          targetBytes,
          maxWidth: maxDimension,
          maxHeight: maxDimension,
        });

        if (jobRef.current !== jobId) return;

        hasResultRef.current = true;
        setResult({ ...output, size: output.blob ? output.blob.size : null });
        setBusy(false);

        track(EVENTS.PROCESSING_COMPLETED, {
          tool: toolSlug,
          mode: config.mode,
          outputFormat: resolvedOutputType,
          engine: output.engine,
          durationBucket: durationBucket(performance.now() - startedAt),
          reductionBucket: output.blob
            ? reductionBucket(reductionPercent(file.size, output.blob.size))
            : "not-possible",
        });
      } catch (compressError) {
        if (jobRef.current !== jobId) return;
        setBusy(false);
        setError(
          compressError?.message ||
            "Something went wrong while compressing. Try a different format or a smaller image.",
        );
        track(EVENTS.PROCESSING_FAILED, { tool: toolSlug, reason: "encode" });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [
    file,
    original?.width,
    quality,
    resolvedOutputType,
    targetBytes,
    maxDimension,
    config.mode,
    toolSlug,
  ]);

  /* --- download --- */

  const handleDownload = useCallback(() => {
    if (!result?.blob) return;
    const extension = EXTENSIONS[result.outputType] || "jpg";
    downloadBlob(
      result.blob,
      suffixFilename(original?.name || "image", "compressed", extension),
    );
    track(EVENTS.DOWNLOAD_CLICKED, {
      tool: toolSlug,
      outputFormat: result.outputType,
      sizeBucket: sizeBucket(result.size),
    });
  }, [result, original?.name, toolSlug]);

  // Only offer the WebP shortcut when it's actually one of this tool's options.
  const canSuggestWebp =
    resolvedOutputType !== "image/webp" && config.outputFormats?.includes("image/webp");

  /* --- render --- */

  const errorBanner = error && (
    <p
      role="alert"
      className="border-b border-critical-line bg-critical-soft px-4 py-3 text-sm text-critical"
    >
      {error}
    </p>
  );

  /* Empty state — the drop zone is the whole tool. */
  if (!file || !original?.width) {
    return (
      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        {errorBanner}
        <UploadZone
          accept={config.accept}
          onFile={handleFile}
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

  /* Working state — a single framed panel: toolbar, body, action footer. */
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <svg className="size-4 shrink-0 text-subtle" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 2.5h6l4 4v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
            <path d="M9 2.5v4h4" />
          </svg>
          <p className="truncate text-[13px] font-medium text-ink">{original.name}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="shrink-0 text-[13px] font-medium text-muted transition-colors hover:text-ink"
        >
          Replace
        </button>
      </div>

      {errorBanner}

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px]">
        <ResultPanel
          original={original}
          originalUrl={originalUrl}
          result={result}
          resultUrl={resultUrl}
          busy={busy}
          canSuggestWebp={canSuggestWebp}
          onSwitchToWebp={() => setOutputType("image/webp")}
        />

        <div className="border-t border-line lg:border-l lg:border-t-0">
          <SettingsPanel
            config={config}
            quality={quality}
            onQualityChange={setQuality}
            outputType={outputType}
            onOutputTypeChange={setOutputType}
            targetBytes={targetBytes}
            onTargetBytesChange={setTargetBytes}
            maxDimension={maxDimension}
            onMaxDimensionChange={setMaxDimension}
            resolvedOutputType={resolvedOutputType}
            // Controls stay live while a re-encode is in flight — the slider
            // has to keep moving for the feedback loop to feel immediate.
            busy={false}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <PrivacyNote />
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result || result.cannotCompress || busy}
          className="flex items-center justify-center gap-2 rounded-lg bg-solid px-5 py-2.5 text-sm font-semibold text-solid-fg transition-colors hover:bg-solid-hover disabled:cursor-not-allowed disabled:opacity-35 sm:min-w-52"
        >
          <svg className="size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 3v10m0 0-4-4m4 4 4-4" />
            <path d="M3.5 14.5V16a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
          </svg>
          {result?.cannotCompress
            ? "Nothing to download"
            : result
              ? `Download ${formatBytes(result.size)}`
              : "Download"}
        </button>
      </div>
    </div>
  );
}
