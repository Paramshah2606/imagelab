/** Formatting helpers shared by every tool UI. */

const UNITS = ["B", "KB", "MB", "GB"];

/**
 * Human-readable file size using decimal units (what OS file managers and
 * "compress to 100KB" style searches actually mean by KB).
 */
export function formatBytes(bytes, { decimals } = {}) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 B";

  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit += 1;
  }

  // Bytes are always whole; KB gets 0–1 decimals, MB and up get 2 significant-ish decimals.
  const places =
    decimals ?? (unit === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2);

  return `${value.toFixed(places).replace(/\.0+$/, "")} ${UNITS[unit]}`;
}

/** Parse "100kb", "2 MB", "500000" into bytes. Returns null when unparseable. */
export function parseBytes(input) {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (typeof input !== "string") return null;

  const match = input.trim().toLowerCase().match(/^([\d.]+)\s*(b|kb|mb|gb)?$/);
  if (!match) return null;

  const amount = Number.parseFloat(match[1]);
  if (!Number.isFinite(amount)) return null;

  const factor = { b: 1, kb: 1000, mb: 1000 ** 2, gb: 1000 ** 3 }[
    match[2] || "kb"
  ];
  return Math.round(amount * factor);
}

/**
 * Size reduction from original to result.
 * Negative when the result is larger, which is a real outcome when
 * re-encoding an already-optimised file.
 */
export function reductionPercent(originalBytes, resultBytes) {
  if (!originalBytes) return 0;
  return ((originalBytes - resultBytes) / originalBytes) * 100;
}

export function formatPercent(value, decimals = 1) {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(decimals)}%`;
}

export function formatDimensions(width, height) {
  if (!width || !height) return "—";
  return `${width} × ${height}`;
}

/** "photo.jpg" + "webp" -> "photo.webp" */
export function replaceExtension(filename, extension) {
  const base = filename.replace(/\.[^./\\]+$/, "") || "image";
  return `${base}.${extension}`;
}

/** "photo.jpg" -> "photo-compressed.jpg" */
export function suffixFilename(filename, suffix, extension) {
  const base = filename.replace(/\.[^./\\]+$/, "") || "image";
  const ext = extension || filename.split(".").pop() || "jpg";
  return `${base}-${suffix}.${ext}`;
}
