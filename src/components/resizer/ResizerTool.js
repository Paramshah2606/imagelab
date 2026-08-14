"use client";

import { useMemo, useState } from "react";
import ResizerSettings from "./ResizerSettings";
import ResultPanel from "@/components/compressor/ResultPanel";
import ToolShell, { EmptyShell, DownloadButton } from "@/components/tool/ToolShell";
import useImageJob from "@/lib/hooks/useImageJob";

const ENCODABLE = ["image/jpeg", "image/webp", "image/png"];

function resolveOutputType(selected, inputType) {
  if (selected !== "auto") return selected;
  return ENCODABLE.includes(inputType) ? inputType : "image/jpeg";
}

const clampDimension = (value) =>
  Math.max(1, Math.min(20000, Math.round(Number(value) || 0)));

export default function ResizerTool({ config, toolSlug }) {
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [locked, setLocked] = useState(true);
  const [quality, setQuality] = useState(config.defaultQuality ?? 0.85);
  const [outputType, setOutputType] = useState(config.defaultOutput ?? "auto");
  const [source, setSource] = useState(null);

  const resolvedOutputType = resolveOutputType(outputType, source?.type);
  const ratio = source ? source.width / source.height : 1;

  const numericWidth = clampDimension(width);
  const numericHeight = clampDimension(height);

  const jobOptions = useMemo(
    () => ({
      outputType: resolvedOutputType,
      quality,
      mode: "resize",
      exactWidth: numericWidth,
      exactHeight: numericHeight,
    }),
    [resolvedOutputType, quality, numericWidth, numericHeight],
  );

  const job = useImageJob({
    accept: config.accept,
    toolSlug,
    jobOptions,
    downloadSuffix: config.downloadSuffix || "resized",
    // Nothing to run until the source dimensions have seeded the inputs.
    ready: Boolean(source && width && height),
  });

  const handleFile = async (file) => {
    setSource(null);
    await job.selectFile(file);
    try {
      const { readImageInfo } = await import("@/lib/image/client");
      const info = await readImageInfo(file);
      setSource({ ...info, type: file.type });
      setWidth(String(info.width));
      setHeight(String(info.height));
    } catch {
      // useImageJob surfaces the decode error; nothing to add here.
    }
  };

  /* Editing one dimension drives the other while the ratio is locked. */
  const changeWidth = (value) => {
    setWidth(value);
    if (locked && value) setHeight(String(Math.max(1, Math.round(Number(value) / ratio))));
  };

  const changeHeight = (value) => {
    setHeight(value);
    if (locked && value) setWidth(String(Math.max(1, Math.round(Number(value) * ratio))));
  };

  const applyScale = (percent) => {
    if (!source) return;
    setWidth(String(Math.max(1, Math.round((source.width * percent) / 100))));
    setHeight(String(Math.max(1, Math.round((source.height * percent) / 100))));
  };

  const applyPreset = (preset) => {
    setLocked(false);
    setWidth(String(preset.width));
    setHeight(String(preset.height));
  };

  if (!job.file || !job.original?.width) {
    return (
      <EmptyShell
        accept={config.accept}
        onFile={handleFile}
        error={job.error}
        busy={job.busy}
      />
    );
  }

  const upscaling =
    Boolean(source) && (numericWidth > source.width || numericHeight > source.height);

  return (
    <ToolShell
      fileName={job.original.name}
      onReset={() => {
        setSource(null);
        setWidth("");
        setHeight("");
        job.reset();
      }}
      error={job.error}
      result={
        <ResultPanel
          original={job.original}
          originalUrl={job.originalUrl}
          result={job.result}
          resultUrl={job.resultUrl}
          busy={job.busy}
          resultLabel="Resized"
        />
      }
      settings={
        <ResizerSettings
          config={config}
          width={width}
          height={height}
          onWidthChange={changeWidth}
          onHeightChange={changeHeight}
          locked={locked}
          onLockedChange={setLocked}
          onScale={applyScale}
          onPreset={applyPreset}
          outputType={outputType}
          onOutputTypeChange={setOutputType}
          quality={quality}
          onQualityChange={setQuality}
          resolvedOutputType={resolvedOutputType}
          original={source || job.original}
          upscaling={upscaling}
        />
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
