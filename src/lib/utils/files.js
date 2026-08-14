/** File validation and download helpers. All client-side. */

export const MIME_LABELS = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/gif": "GIF",
  "image/avif": "AVIF",
  "image/bmp": "BMP",
};

export const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/**
 * Guardrail rather than a hard technical limit. Very large images can exhaust
 * memory on mobile devices, and failing early with a clear message beats a
 * browser tab crash.
 */
export const MAX_FILE_BYTES = 50 * 1000 * 1000;

export function mimeLabel(mime) {
  return MIME_LABELS[mime] || (mime || "").split("/")[1]?.toUpperCase() || "?";
}

/**
 * Validate a single file against a tool's accepted MIME types.
 * Returns { ok: true } or { ok: false, code, message }.
 */
export function validateFile(file, acceptedTypes) {
  if (!file) {
    return { ok: false, code: "missing", message: "No file was selected." };
  }

  if (!file.type.startsWith("image/")) {
    return {
      ok: false,
      code: "not-an-image",
      message: `“${file.name}” doesn’t look like an image file.`,
    };
  }

  if (acceptedTypes?.length && !acceptedTypes.includes(file.type)) {
    const list = acceptedTypes.map(mimeLabel).join(", ");
    return {
      ok: false,
      code: "unsupported-type",
      message: `${mimeLabel(file.type)} isn’t supported here. This tool accepts ${list}.`,
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      code: "too-large",
      message:
        "That file is over 50 MB. Very large images can run your browser out of memory, so we cap it here.",
    };
  }

  if (file.size === 0) {
    return { ok: false, code: "empty", message: "That file is empty." };
  }

  return { ok: true };
}

/** Pull image files out of a drop event or file input, ignoring the rest. */
export function firstImageFrom(list) {
  if (!list) return null;
  return Array.from(list).find((f) => f.type.startsWith("image/")) || null;
}

/** Trigger a browser download for a Blob without touching the network. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoke on the next frame so Safari has committed the navigation.
  requestAnimationFrame(() => URL.revokeObjectURL(url));
}
