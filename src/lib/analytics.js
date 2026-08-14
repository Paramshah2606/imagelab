/**
 * Lightweight, privacy-conscious event layer.
 *
 * Nothing is sent anywhere today — events are handed to whatever sink is
 * registered (none by default) so a provider can be added later without
 * touching a single call site. Payloads are deliberately limited to
 * non-identifying, aggregate-shaped values: never file names, never file
 * contents, never image data.
 */

export const EVENTS = {
  TOOL_OPENED: "tool_opened",
  FILE_SELECTED: "file_selected",
  PROCESSING_STARTED: "processing_started",
  PROCESSING_COMPLETED: "processing_completed",
  PROCESSING_FAILED: "processing_failed",
  DOWNLOAD_CLICKED: "download_clicked",
  TOOL_NAVIGATION: "tool_navigation",
};

/** Fields we allow through. Anything else in a payload is dropped. */
const ALLOWED_KEYS = new Set([
  "tool",
  "mode",
  "inputFormat",
  "outputFormat",
  "quality",
  "sizeBucket",
  "megapixelBucket",
  "durationBucket",
  "reductionBucket",
  "engine",
  "reason",
  "from",
  "to",
]);

let sink = null;

/** Register a destination for events, e.g. a privacy-friendly analytics call. */
export function setAnalyticsSink(fn) {
  sink = typeof fn === "function" ? fn : null;
}

/** Bucket a byte count so we never record an identifying exact file size. */
export function sizeBucket(bytes) {
  if (!Number.isFinite(bytes)) return "unknown";
  const mb = bytes / 1_000_000;
  if (mb < 0.25) return "<0.25MB";
  if (mb < 1) return "0.25-1MB";
  if (mb < 3) return "1-3MB";
  if (mb < 8) return "3-8MB";
  if (mb < 20) return "8-20MB";
  return ">20MB";
}

export function durationBucket(ms) {
  if (!Number.isFinite(ms)) return "unknown";
  if (ms < 250) return "<250ms";
  if (ms < 1000) return "250ms-1s";
  if (ms < 3000) return "1-3s";
  if (ms < 10000) return "3-10s";
  return ">10s";
}

export function reductionBucket(percent) {
  if (!Number.isFinite(percent)) return "unknown";
  if (percent < 0) return "larger";
  if (percent < 25) return "0-25%";
  if (percent < 50) return "25-50%";
  if (percent < 75) return "50-75%";
  if (percent < 90) return "75-90%";
  return "90%+";
}

function sanitize(payload) {
  const clean = {};
  for (const [key, value] of Object.entries(payload || {})) {
    if (!ALLOWED_KEYS.has(key)) continue;
    if (value === undefined || value === null) continue;
    clean[key] =
      typeof value === "number" || typeof value === "boolean"
        ? value
        : String(value).slice(0, 64);
  }
  return clean;
}

export function track(event, payload) {
  if (typeof window === "undefined" || !sink) return;
  try {
    sink(event, sanitize(payload));
  } catch {
    // Analytics must never break the tool.
  }
}
