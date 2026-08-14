"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { downloadBlob, validateFile, EXTENSIONS } from "@/lib/utils/files";
import { suffixFilename, reductionPercent } from "@/lib/utils/format";
import {
  EVENTS,
  durationBucket,
  reductionBucket,
  sizeBucket,
  track,
} from "@/lib/analytics";

/** Re-run this long after the last settings change. */
const SETTLE_MS = 220;

/**
 * Everything a single-image tool needs: selection, validation, decoding,
 * running the job, superseding stale jobs, object URLs and download.
 *
 * Tools supply their own settings UI and a memoised `jobOptions` object; this
 * owns the rest, so a new tool is a settings panel rather than another copy of
 * this logic.
 */
export default function useImageJob({
  accept,
  toolSlug,
  jobOptions,
  downloadSuffix = "edited",
  ready = true,
}) {
  const [file, setFile] = useState(null);
  const [original, setOriginal] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Guards against a slow job overwriting the result of a newer one.
  const jobRef = useRef(0);
  const hasResultRef = useRef(false);

  useEffect(() => {
    track(EVENTS.TOOL_OPENED, { tool: toolSlug });
  }, [toolSlug]);

  /* Object URLs are derived, not stored; the effects only release them. */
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

  const reset = useCallback(() => {
    jobRef.current += 1;
    hasResultRef.current = false;
    setFile(null);
    setOriginal(null);
    setResult(null);
    setError(null);
    setBusy(false);
  }, []);

  const selectFile = useCallback(
    async (selected) => {
      const validation = validateFile(selected, accept);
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
    [accept, toolSlug],
  );

  useEffect(() => {
    if (!file || !original?.width || !ready) return undefined;

    const jobId = ++jobRef.current;
    const delay = hasResultRef.current ? SETTLE_MS : 0;

    const timer = setTimeout(async () => {
      setBusy(true);
      setError(null);

      const startedAt = performance.now();
      track(EVENTS.PROCESSING_STARTED, {
        tool: toolSlug,
        mode: jobOptions.mode,
        inputFormat: file.type,
        outputFormat: jobOptions.outputType,
      });

      try {
        const { processFile } = await import("@/lib/image/client");
        const output = await processFile(file, jobOptions);

        if (jobRef.current !== jobId) return;

        hasResultRef.current = true;
        setResult({ ...output, size: output.blob ? output.blob.size : null });
        setBusy(false);

        track(EVENTS.PROCESSING_COMPLETED, {
          tool: toolSlug,
          mode: jobOptions.mode,
          outputFormat: jobOptions.outputType,
          engine: output.engine,
          durationBucket: durationBucket(performance.now() - startedAt),
          reductionBucket: output.blob
            ? reductionBucket(reductionPercent(file.size, output.blob.size))
            : "not-possible",
        });
      } catch (jobError) {
        if (jobRef.current !== jobId) return;
        setBusy(false);
        setError(
          jobError?.message ||
            "Something went wrong. Try a different format or a smaller image.",
        );
        track(EVENTS.PROCESSING_FAILED, { tool: toolSlug, reason: "encode" });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [file, original?.width, jobOptions, ready, toolSlug]);

  const download = useCallback(() => {
    if (!result?.blob) return;
    const extension = EXTENSIONS[result.outputType] || "jpg";
    downloadBlob(
      result.blob,
      suffixFilename(original?.name || "image", downloadSuffix, extension),
    );
    track(EVENTS.DOWNLOAD_CLICKED, {
      tool: toolSlug,
      outputFormat: result.outputType,
      sizeBucket: sizeBucket(result.size),
    });
  }, [result, original?.name, downloadSuffix, toolSlug]);

  return {
    file,
    original,
    originalUrl,
    result,
    resultUrl,
    busy,
    error,
    setError,
    selectFile,
    reset,
    download,
  };
}
