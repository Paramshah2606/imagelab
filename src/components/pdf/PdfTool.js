"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import UploadZone from "@/components/compressor/UploadZone";
import PrivacyNote from "@/components/tool/PrivacyNote";
import { DownloadButton } from "@/components/tool/ToolShell";
import { PAGE_SIZES } from "@/lib/pdf/build";
import { downloadBlob, validateFile } from "@/lib/utils/files";
import { formatBytes, replaceExtension } from "@/lib/utils/format";
import { EVENTS, durationBucket, sizeBucket, track } from "@/lib/analytics";

/* eslint-disable @next/next/no-img-element -- blob URLs, which next/image
   cannot optimise and must not try to fetch. */

const MARGINS = [
  { label: "None", value: 0 },
  { label: "Small", value: 18 },
  { label: "Normal", value: 36 },
];

let nextId = 1;

export default function PdfTool({ config, toolSlug }) {
  const [pages, setPages] = useState([]);
  const [pageSizeKey, setPageSizeKey] = useState("a4");
  const [margin, setMargin] = useState(36);
  const [orientation, setOrientation] = useState("auto");
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState(null);
  const [pdf, setPdf] = useState(null);

  useEffect(() => {
    track(EVENTS.TOOL_OPENED, { tool: toolSlug });
  }, [toolSlug]);

  /* Thumbnail URLs are created when a page is added and revoked when it goes
     away, so nothing is allocated or freed during render. */
  const pagesRef = useRef(pages);
  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);

  useEffect(
    () => () => {
      for (const page of pagesRef.current) URL.revokeObjectURL(page.url);
    },
    [],
  );

  const dropPages = useCallback((doomed) => {
    for (const page of doomed) URL.revokeObjectURL(page.url);
  }, []);

  const addFiles = useCallback(
    (fileList) => {
      const incoming = Array.from(fileList || []);
      const accepted = [];
      let rejected = null;

      for (const file of incoming) {
        const check = validateFile(file, config.accept);
        if (check.ok) accepted.push({ id: nextId++, file, url: URL.createObjectURL(file) });
        else rejected = check.message;
      }

      if (accepted.length) {
        setPdf(null);
        setPages((current) => [...current, ...accepted]);
        track(EVENTS.FILE_SELECTED, { tool: toolSlug, sizeBucket: sizeBucket(accepted[0].file.size) });
      }
      setError(rejected);
    },
    [config.accept, toolSlug],
  );

  const move = (index, delta) => {
    setPdf(null);
    setPages((current) => {
      const next = [...current];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const remove = (id) => {
    setPdf(null);
    setPages((current) => {
      dropPages(current.filter((page) => page.id === id));
      return current.filter((page) => page.id !== id);
    });
  };

  const clearAll = () => {
    dropPages(pages);
    setPages([]);
    setPdf(null);
    setError(null);
  };

  const build = async () => {
    if (!pages.length) return;
    setBuilding(true);
    setError(null);
    const startedAt = performance.now();
    track(EVENTS.PROCESSING_STARTED, { tool: toolSlug, mode: "pdf" });

    try {
      const [{ processFile }, { buildPdf }] = await Promise.all([
        import("@/lib/image/client"),
        import("@/lib/pdf/build"),
      ]);

      const rendered = [];
      for (const page of pages) {
        // Always re-encode: it applies EXIF orientation (so phone photos aren't
        // sideways) and flattens any alpha, which PDF image streams can't carry.
        const output = await processFile(page.file, {
          outputType: "image/jpeg",
          quality: config.defaultQuality ?? 0.92,
          mode: "convert",
          maxWidth: config.maxPageDimension || 0,
          maxHeight: config.maxPageDimension || 0,
        });
        rendered.push({
          bytes: new Uint8Array(await output.blob.arrayBuffer()),
          width: output.width,
          height: output.height,
        });
      }

      const blob = buildPdf(rendered, {
        pageSize: PAGE_SIZES[pageSizeKey],
        margin,
        orientation,
      });

      setPdf(blob);
      track(EVENTS.PROCESSING_COMPLETED, {
        tool: toolSlug,
        mode: "pdf",
        durationBucket: durationBucket(performance.now() - startedAt),
        sizeBucket: sizeBucket(blob.size),
      });
    } catch (buildError) {
      setError(buildError?.message || "Couldn’t build the PDF from those images.");
      track(EVENTS.PROCESSING_FAILED, { tool: toolSlug, reason: "pdf" });
    } finally {
      setBuilding(false);
    }
  };

  const download = () => {
    if (!pdf) return;
    const name =
      pages.length === 1 ? replaceExtension(pages[0].file.name, "pdf") : "images.pdf";
    downloadBlob(pdf, name);
    track(EVENTS.DOWNLOAD_CLICKED, { tool: toolSlug, sizeBucket: sizeBucket(pdf.size) });
  };

  if (!pages.length) {
    return (
      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        {error && (
          <p role="alert" className="border-b border-critical-line bg-critical-soft px-4 py-3 text-sm text-critical">
            {error}
          </p>
        )}
        <UploadZone accept={config.accept} onFile={(file) => addFiles([file])} multiple onFiles={addFiles} />
        <div className="border-t border-line px-4 py-2.5">
          <PrivacyNote />
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <p className="text-[13px] font-medium text-ink tabular">
          {pages.length} {pages.length === 1 ? "page" : "pages"}
        </p>
        <div className="flex items-center gap-4">
          <label className="cursor-pointer text-[13px] font-medium text-muted transition-colors hover:text-ink">
            Add more
            <input
              type="file"
              multiple
              accept={config.accept.join(",")}
              className="sr-only"
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={clearAll}
            className="text-[13px] font-medium text-muted transition-colors hover:text-ink"
          >
            Clear
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="border-b border-critical-line bg-critical-soft px-4 py-3 text-sm text-critical">
          {error}
        </p>
      )}

      <div className="lg:grid" style={{ gridTemplateColumns: "minmax(0, 1fr) 300px" }}>
        <ol className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 xl:grid-cols-4">
          {pages.map((page, index) => (
            <li key={page.id} data-pdf-page={index} className="group relative">
              <div className="flex aspect-3/4 items-center justify-center overflow-hidden rounded-lg border border-line bg-sunken">
                <img
                  src={page.url}
                  alt={`Page ${index + 1}: ${page.file.name}`}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="truncate text-[11px] text-subtle tabular">
                  {index + 1}. {page.file.name}
                </span>
              </div>

              <div className="absolute inset-x-1 top-1 flex justify-between opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${page.file.name} earlier`}
                    className="flex size-6 items-center justify-center rounded bg-ink/80 text-bg disabled:opacity-30"
                  >
                    <svg className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === pages.length - 1}
                    aria-label={`Move ${page.file.name} later`}
                    className="flex size-6 items-center justify-center rounded bg-ink/80 text-bg disabled:opacity-30"
                  >
                    <svg className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(page.id)}
                  aria-label={`Remove ${page.file.name}`}
                  className="flex size-6 items-center justify-center rounded bg-ink/80 text-bg"
                >
                  <svg className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                </button>
              </div>
            </li>
          ))}
        </ol>

        <div className="space-y-5 border-t border-line p-4 sm:p-5 lg:border-l lg:border-t-0">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-subtle">
            Page setup
          </h3>

          <div>
            <p className="text-sm font-medium text-ink">Size</p>
            <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-sunken p-1">
              {Object.entries(PAGE_SIZES).map(([key, size]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setPageSizeKey(key);
                    setPdf(null);
                  }}
                  aria-pressed={pageSizeKey === key}
                  className={`rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors ${
                    pageSizeKey === key ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          {pageSizeKey !== "fit" && (
            <>
              <div>
                <p className="text-sm font-medium text-ink">Orientation</p>
                <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-sunken p-1">
                  {["auto", "portrait", "landscape"].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setOrientation(value);
                        setPdf(null);
                      }}
                      aria-pressed={orientation === value}
                      className={`rounded-lg px-2 py-1.5 text-[13px] font-medium capitalize transition-colors ${
                        orientation === value ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-ink">Margin</p>
                <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-sunken p-1">
                  {MARGINS.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => {
                        setMargin(option.value);
                        setPdf(null);
                      }}
                      aria-pressed={margin === option.value}
                      className={`rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors ${
                        margin === option.value ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <p className="text-[13px] leading-relaxed text-subtle">
            {pageSizeKey === "fit"
              ? "Each page is exactly the size of its image — no scaling, no borders."
              : "Pages appear in the order shown. Use the arrows on a thumbnail to move it."}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <PrivacyNote />
        {pdf ? (
          <DownloadButton onClick={download} bytes={pdf.size} />
        ) : (
          <button
            type="button"
            onClick={build}
            disabled={building}
            className="flex items-center justify-center gap-2 rounded-lg bg-solid px-5 py-2.5 text-sm font-semibold text-solid-fg transition-colors hover:bg-solid-hover disabled:opacity-50 sm:min-w-52"
          >
            {building ? "Building…" : `Create PDF (${pages.length})`}
          </button>
        )}
      </div>

      {pdf && (
        <p className="border-t border-line px-4 py-2.5 text-center text-[13px] text-subtle tabular">
          PDF ready · {formatBytes(pdf.size)} · {pages.length}{" "}
          {pages.length === 1 ? "page" : "pages"}
        </p>
      )}
    </div>
  );
}
