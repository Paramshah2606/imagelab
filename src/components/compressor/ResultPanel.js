"use client";

import { useState } from "react";
import CompareSlider from "./CompareSlider";
import PreviewDialog from "./PreviewDialog";
import {
  formatBytes,
  formatDimensions,
  formatPercent,
  reductionPercent,
} from "@/lib/utils/format";
import { mimeLabel } from "@/lib/utils/files";

const ALPHA_TYPES = new Set(["image/png", "image/webp"]);

/** One cell of the result strip. Numbers are tabular so they don't jitter. */
function Metric({ label, value, sub, emphasis }) {
  return (
    <div data-metric={label.toLowerCase()} className="px-4 py-3 sm:px-5">
      <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">{label}</p>
      <p
        className={`mt-1 tabular ${
          emphasis
            ? "text-2xl font-semibold text-positive sm:text-[1.75rem]"
            : "text-lg font-medium text-ink"
        }`}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-subtle tabular">{sub}</p>}
    </div>
  );
}

function Notice({ tone = "caution", title, children }) {
  const tones = {
    caution: "border-caution-line bg-caution-soft text-caution",
    info: "border-accent-line bg-accent-soft text-accent",
  };
  return (
    <div className={`border-b px-4 py-3 sm:px-5 ${tones[tone]}`}>
      <p className="text-sm font-medium">{title}</p>
      {children && <p className="mt-0.5 text-sm leading-relaxed opacity-90">{children}</p>}
    </div>
  );
}

/**
 * The readout and the comparison. The download action lives in the tool
 * shell's footer rather than here, so it stays the last thing on the page on
 * every screen size.
 */
export default function ResultPanel({
  original,
  originalUrl,
  result,
  resultUrl,
  busy,
  resultLabel = "Compressed",
  onSwitchToWebp,
  canSuggestWebp,
}) {
  const [dialogView, setDialogView] = useState(null);

  const blocked = result?.cannotCompress;
  const reduction = result?.size ? reductionPercent(original.size, result.size) : null;
  // Legitimate when converting or resizing — the point wasn't a smaller file.
  const grew = Boolean(result?.largerThanOriginal);

  return (
    <div className="min-w-0">
      {/* Result strip — three cells divided by hairlines, like a readout. */}
      {blocked ? (
        <div className="border-b border-line px-4 py-4 sm:px-5">
          <p className="font-medium text-ink">
            {result.alreadyMeetsTarget ? "Already under your target" : "Can’t be made smaller"}
          </p>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
            {result.alreadyMeetsTarget
              ? "This image is already below the size you asked for. Use the file you have."
              : result.alreadyOptimised
                ? "It’s already compressed about as far as it goes. Pushing further would cost visible quality for almost nothing."
                : "Nothing beat your original at this format and size. Try WebP, or reduce the dimensions."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
          <Metric
            label="Original"
            value={formatBytes(original.size)}
            sub={`${mimeLabel(original.type)} · ${formatDimensions(original.width, original.height)}`}
          />
          <Metric
            label={resultLabel}
            value={result ? formatBytes(result.size) : "—"}
            sub={
              result
                ? `${mimeLabel(result.outputType)} · ${formatDimensions(result.width, result.height)}`
                : " "
            }
          />
          <Metric
            label={grew ? "Change" : "Saved"}
            emphasis={!grew}
            value={
              reduction === null
                ? "—"
                : grew
                  ? `+${formatPercent(Math.abs(reduction), 0)}`
                  : formatPercent(reduction, reduction >= 10 ? 0 : 1)
            }
            sub={
              result
                ? `${formatBytes(Math.abs(original.size - result.size))} ${grew ? "larger" : "smaller"}`
                : " "
            }
          />
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {busy
          ? "Compressing."
          : blocked
            ? "This image cannot be made meaningfully smaller."
            : result
              ? `Reduced from ${formatBytes(original.size)} to ${formatBytes(result.size)}, ${formatPercent(reduction)} smaller.`
              : ""}
      </p>

      {grew && (
        <Notice title="This output is larger than your original">
          That happens when the source was already efficiently encoded. Lower the
          quality if size matters more than the format change.
        </Notice>
      )}

      {result?.qualityCapped && (
        <Notice title="Quality capped to keep the file smaller">
          Any higher and the result would be bigger than your original.
        </Notice>
      )}

      {blocked && canSuggestWebp && (
        <Notice tone="info" title="WebP would probably work">
          <button
            type="button"
            onClick={onSwitchToWebp}
            className="font-medium underline underline-offset-4"
          >
            Switch the output to WebP
          </button>{" "}
          — it compresses where re-encoding the same format can&rsquo;t.
        </Notice>
      )}

      {result?.flattenedTransparency && (
        <Notice tone="info" title="Transparency flattened onto white">
          JPG has no transparency. Choose WebP or PNG to keep it.
        </Notice>
      )}

      <CompareSlider
        beforeUrl={originalUrl}
        afterUrl={blocked ? null : resultUrl}
        checkered={ALPHA_TYPES.has(result?.outputType) || ALPHA_TYPES.has(original.type)}
        busy={busy}
        onExpand={() => setDialogView("result")}
      />

      <PreviewDialog
        open={dialogView !== null}
        view={dialogView || "original"}
        onViewChange={setDialogView}
        original={original}
        originalUrl={originalUrl}
        result={result}
        resultUrl={blocked ? null : resultUrl}
        onClose={() => setDialogView(null)}
      />
    </div>
  );
}
