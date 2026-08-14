"use client";

import { useMemo, useState } from "react";
import SettingsPanel from "./SettingsPanel";
import ResultPanel from "./ResultPanel";
import ToolShell, { EmptyShell, DownloadButton } from "@/components/tool/ToolShell";
import useImageJob from "@/lib/hooks/useImageJob";

const ENCODABLE = ["image/jpeg", "image/webp", "image/png"];

function resolveOutputType(selected, inputType) {
  if (selected !== "auto") return selected;
  return ENCODABLE.includes(inputType) ? inputType : "image/jpeg";
}

/**
 * Drives compression, target-size and format conversion — the three are the
 * same interaction with different settings, so they share one component and
 * differ only through the tool's `ui` config.
 */
export default function CompressorTool({ config, toolSlug }) {
  const [quality, setQuality] = useState(config.defaultQuality ?? 0.75);
  const [outputType, setOutputType] = useState(config.defaultOutput ?? "auto");
  const [targetBytes, setTargetBytes] = useState(config.defaultTargetBytes ?? 100000);
  const [maxDimension, setMaxDimension] = useState(0);
  const [inputType, setInputType] = useState(null);

  const resolvedOutputType = resolveOutputType(outputType, inputType);

  const jobOptions = useMemo(
    () => ({
      outputType: resolvedOutputType,
      quality,
      mode: config.mode,
      targetBytes,
      maxWidth: maxDimension,
      maxHeight: maxDimension,
    }),
    [resolvedOutputType, quality, config.mode, targetBytes, maxDimension],
  );

  const job = useImageJob({
    accept: config.accept,
    toolSlug,
    jobOptions,
    downloadSuffix: config.downloadSuffix || "compressed",
  });

  const handleFile = (file) => {
    setInputType(file.type);
    job.selectFile(file);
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

  // Only offer the WebP shortcut when it's actually one of this tool's options.
  const canSuggestWebp =
    resolvedOutputType !== "image/webp" && config.outputFormats?.includes("image/webp");

  return (
    <ToolShell
      fileName={job.original.name}
      onReset={job.reset}
      error={job.error}
      result={
        <ResultPanel
          original={job.original}
          originalUrl={job.originalUrl}
          result={job.result}
          resultUrl={job.resultUrl}
          busy={job.busy}
          resultLabel={config.resultLabel || "Compressed"}
          canSuggestWebp={canSuggestWebp}
          onSwitchToWebp={() => setOutputType("image/webp")}
        />
      }
      settings={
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
          // Controls stay live while a re-encode is in flight — the slider has
          // to keep moving for the feedback loop to feel immediate.
          busy={false}
        />
      }
      action={
        <DownloadButton
          onClick={job.download}
          disabled={!job.result || job.result.cannotCompress || job.busy}
          bytes={job.result?.size}
          label={job.result?.cannotCompress ? "Nothing to download" : undefined}
        />
      }
    />
  );
}
