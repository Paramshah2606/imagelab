/**
 * Browser image compression engine.
 *
 * Deliberately dependency-free: decoding, scaling and encoding are all done
 * with platform APIs (createImageBitmap + Canvas/OffscreenCanvas), so nothing
 * heavy has to be downloaded before a user can compress an image.
 *
 * This module is environment-agnostic — it runs unchanged inside a Web Worker
 * (OffscreenCanvas) and on the main thread (HTMLCanvasElement) so the worker
 * path can fall back gracefully.
 */

/** Formats a canvas can actually encode to. */
export const ENCODABLE_TYPES = ["image/jpeg", "image/webp", "image/png"];

/** Formats that discard information, and therefore respond to a quality value. */
const LOSSY_TYPES = new Set(["image/jpeg", "image/webp"]);

export function isLossy(type) {
  return LOSSY_TYPES.has(type);
}

function createCanvas(width, height) {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  if (typeof document === "undefined") {
    throw new Error("No canvas implementation is available in this context.");
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function encode(canvas, type, quality) {
  if (typeof canvas.convertToBlob === "function") {
    return canvas.convertToBlob({ type, quality });
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("The browser could not encode this image.")),
      type,
      quality,
    );
  });
}

/**
 * Encode and verify the browser honoured the requested format. Browsers are
 * allowed to silently fall back to PNG for a type they can't write, which
 * would otherwise show the user a "compressed" file that is much larger.
 */
async function encodeAs(canvas, type, quality) {
  const blob = await encode(canvas, type, quality);
  if (blob.type && blob.type !== type) {
    throw new Error(`This browser can’t write ${type.split("/")[1].toUpperCase()} files.`);
  }
  return blob;
}

/** Scale (width, height) to fit inside the given bounds, never scaling up. */
export function fitWithin(width, height, maxWidth, maxHeight) {
  const ratio = Math.min(
    maxWidth ? maxWidth / width : 1,
    maxHeight ? maxHeight / height : 1,
    1,
  );
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
    ratio,
  };
}

/**
 * Draw a source onto a canvas at the target size.
 *
 * Large downscales are done in halving steps. A single drawImage call from
 * 6000px to 800px aliases badly on every engine; stepping down keeps detail
 * and costs a few milliseconds.
 */
function drawScaled(source, sourceWidth, sourceHeight, targetWidth, targetHeight, background) {
  let currentWidth = sourceWidth;
  let currentHeight = sourceHeight;
  let current = source;

  while (currentWidth > targetWidth * 2 && currentHeight > targetHeight * 2) {
    const nextWidth = Math.max(targetWidth, Math.round(currentWidth / 2));
    const nextHeight = Math.max(targetHeight, Math.round(currentHeight / 2));
    const step = createCanvas(nextWidth, nextHeight);
    const stepCtx = step.getContext("2d");
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = "high";
    stepCtx.drawImage(current, 0, 0, nextWidth, nextHeight);
    current = step;
    currentWidth = nextWidth;
    currentHeight = nextHeight;
  }

  const canvas = createCanvas(targetWidth, targetHeight);
  const ctx = canvas.getContext("2d", { alpha: !background });

  if (background) {
    // JPEG has no alpha channel. Without this, transparent pixels come out
    // black on most engines instead of the white users expect.
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(current, 0, 0, targetWidth, targetHeight);

  return { canvas, ctx };
}

/**
 * Sampled transparency check, used only to warn the user before a format
 * change flattens their alpha channel. Sampling keeps this cheap on big images.
 */
function detectAlpha(ctx, width, height) {
  try {
    const { data } = ctx.getImageData(0, 0, width, height);
    const stride = Math.max(4, Math.floor(data.length / 4 / 20000) * 4);
    for (let i = 3; i < data.length; i += stride) {
      if (data[i] < 255) return true;
    }
    return false;
  } catch {
    // getImageData can throw on very large canvases; not knowing is fine here.
    return false;
  }
}

async function decode(file) {
  if (typeof createImageBitmap !== "function") {
    throw new Error("This browser is too old to decode images locally.");
  }
  try {
    // from-image applies EXIF orientation, so phone photos don't come out sideways.
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    try {
      return await createImageBitmap(file);
    } catch {
      throw new Error("That image couldn’t be decoded. It may be corrupt or an unsupported format.");
    }
  }
}

/** Read dimensions (and type) without doing any encoding work. */
export async function readImageInfo(file) {
  const bitmap = await decode(file);
  const info = {
    width: bitmap.width,
    height: bitmap.height,
    type: file.type,
    size: file.size,
  };
  bitmap.close?.();
  return info;
}

const QUALITY_SEARCH_STEPS = 7;
const MAX_DOWNSCALE_ATTEMPTS = 4;

/**
 * Smallest saving worth handing back. Below this the re-encode costs more in
 * quality than it returns in bytes.
 */
const MIN_SAVING_RATIO = 0.03;

/**
 * Modes where getting smaller is the whole point, so a result that isn't
 * meaningfully smaller is treated as a failure. Converting, resizing and
 * cropping are asked for on their own merits — a larger file is a legitimate
 * outcome there and is simply reported.
 */
const SIZE_DRIVEN_MODES = new Set(["quality", "target"]);

/** Copy a crop region out of the source at full resolution. */
function extractRegion(bitmap, crop) {
  const width = Math.max(1, Math.round(crop.width));
  const height = Math.max(1, Math.round(crop.height));
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(
    bitmap,
    Math.round(crop.x),
    Math.round(crop.y),
    width,
    height,
    0,
    0,
    width,
    height,
  );
  return { canvas, width, height };
}

/**
 * Process a single image: compress, convert, resize, crop, or any combination.
 *
 * options:
 *   outputType     - 'image/jpeg' | 'image/webp' | 'image/png'
 *   quality        - 0..1, applied to lossy formats
 *   mode           - 'quality' (default) | 'target' | 'convert' | 'resize' | 'crop'
 *   targetBytes    - required when mode is 'target'
 *   maxWidth/maxHeight  - bounds to fit within, never upscales
 *   exactWidth/exactHeight - explicit output size, overrides the bounds
 *   crop           - { x, y, width, height } in source pixels, applied first
 *
 * onProgress receives 0..1 and is best-effort only.
 */
export async function processImage(file, options = {}, onProgress) {
  const {
    outputType = file.type,
    quality = 0.75,
    maxWidth = 0,
    maxHeight = 0,
    exactWidth = 0,
    exactHeight = 0,
    crop = null,
    mode = "quality",
    targetBytes = 0,
  } = options;

  const report = (value) => {
    try {
      onProgress?.(Math.min(1, Math.max(0, value)));
    } catch {
      /* progress is advisory */
    }
  };

  report(0.05);
  const bitmap = await decode(file);

  try {
    const source = { width: bitmap.width, height: bitmap.height };
    const background = outputType === "image/jpeg" ? "#ffffff" : null;

    // Crop first, so every later measurement is of the region being kept.
    const region = crop
      ? extractRegion(bitmap, crop)
      : { canvas: bitmap, width: source.width, height: source.height };

    const target =
      exactWidth > 0 && exactHeight > 0
        ? { width: Math.round(exactWidth), height: Math.round(exactHeight) }
        : fitWithin(region.width, region.height, maxWidth, maxHeight);

    report(0.2);
    const { canvas } = drawScaled(
      region.canvas,
      region.width,
      region.height,
      target.width,
      target.height,
      background,
    );

    // Only worth checking when we're about to flatten alpha onto a background.
    const willFlatten =
      Boolean(background) && file.type !== "image/jpeg" && sourceHadAlpha(bitmap, source);

    report(0.35);

    const sizeDriven = SIZE_DRIVEN_MODES.has(mode);

    // A size budget only applies in target mode. Callers may pass targetBytes
    // in either mode, so this must be gated on the mode rather than on the
    // value being present.
    const budget = mode === "target" && targetBytes > 0 ? targetBytes : Infinity;

    const ceiling = Math.min(
      budget,
      // One byte under the original, but only where shrinking is the goal. The
      // search maximises size within the ceiling, so an inclusive bound would
      // let it settle on a result exactly equal to the source — which the guard
      // below would discard along with the smaller candidate already found.
      sizeDriven ? file.size - 1 : Infinity,
    );

    const result =
      mode === "target" && targetBytes > 0
        ? await encodeToTarget(canvas, region, outputType, ceiling, target, background, report)
        : await encodeAtQuality(canvas, outputType, quality, target, ceiling, report);

    report(1);

    /**
     * A size-driven result is only worth offering if it is meaningfully
     * smaller. Shaving 0.1% off a file costs a full re-encode — real,
     * permanent quality loss — in exchange for nothing.
     */
    const worthwhile = file.size * (1 - MIN_SAVING_RATIO);

    if (!result?.blob || (sizeDriven && result.blob.size > worthwhile)) {
      return {
        blob: null,
        cannotCompress: true,
        outputType,
        originalWidth: source.width,
        originalHeight: source.height,
        originalSize: file.size,
        originalType: file.type,
        // The source already satisfies the size budget it was given.
        alreadyMeetsTarget: mode === "target" && targetBytes > 0 && file.size <= targetBytes,
        alreadyOptimised: outputType === file.type && !maxWidth && !maxHeight,
      };
    }

    return {
      blob: result.blob,
      width: result.width,
      height: result.height,
      quality: result.quality,
      outputType,
      originalWidth: source.width,
      originalHeight: source.height,
      originalSize: file.size,
      originalType: file.type,
      hitTarget: mode === "target" ? result.blob.size <= targetBytes : null,
      // True when the requested quality would have produced a bigger file and
      // the engine had to come down to stay under the original.
      qualityCapped: Boolean(result.autoAdjusted),
      // Legitimate when converting or resizing; the UI mentions it rather than
      // treating it as a failure.
      largerThanOriginal: result.blob.size > file.size,
      flattenedTransparency: willFlatten,
    };
  } finally {
    bitmap.close?.();
  }
}

/** Detect alpha from the untouched source, since the working canvas is opaque. */
function sourceHadAlpha(bitmap, source) {
  const probeScale = Math.min(1, 400 / Math.max(source.width, source.height));
  const width = Math.max(1, Math.round(source.width * probeScale));
  const height = Math.max(1, Math.round(source.height * probeScale));
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d", { alpha: true });
  ctx.drawImage(bitmap, 0, 0, width, height);
  return detectAlpha(ctx, width, height);
}

const QUALITY_FLOOR = 0.2;
const QUALITY_CEILING = 0.96;

/**
 * Binary-search the encoder's quality range for the largest file that still
 * fits the budget — largest, because among the options that fit, the biggest
 * is the best looking. Returns null when nothing in range fits.
 */
async function searchQuality(canvas, outputType, targetBytes, onStep) {
  let low = QUALITY_FLOOR;
  let high = QUALITY_CEILING;
  let best = null;

  for (let step = 0; step < QUALITY_SEARCH_STEPS; step += 1) {
    const mid = (low + high) / 2;
    const blob = await encodeAs(canvas, outputType, mid);

    if (blob.size <= targetBytes) {
      if (!best || blob.size > best.blob.size) best = { blob, quality: mid };
      low = mid;
    } else {
      high = mid;
    }

    onStep?.((step + 1) / QUALITY_SEARCH_STEPS);
  }

  return best;
}

/**
 * Encode at the quality the user asked for.
 *
 * If that overshoots the ceiling — which happens with small files that are
 * already well compressed, where re-encoding at 75% can genuinely produce a
 * bigger file than the source — it comes down to the best quality that fits
 * rather than handing back something larger. Returns null when even the
 * lowest quality can't beat the original.
 */
async function encodeAtQuality(canvas, outputType, quality, target, ceiling, report) {
  const lossy = isLossy(outputType);
  const blob = await encodeAs(canvas, outputType, lossy ? quality : undefined);

  if (blob.size <= ceiling) {
    return {
      blob,
      width: target.width,
      height: target.height,
      quality: lossy ? quality : null,
      autoAdjusted: false,
    };
  }

  // PNG is lossless — there is no lower quality to fall back to.
  if (!lossy) return null;

  const best = await searchQuality(canvas, outputType, ceiling, (fraction) =>
    report(0.35 + 0.6 * fraction),
  );

  if (!best) return null;

  return { ...best, width: target.width, height: target.height, autoAdjusted: true };
}

/**
 * Hit a file size budget.
 *
 * Quality is tried first because it preserves dimensions, which is what people
 * facing an upload limit actually want. Only when the whole quality range
 * overshoots does it start reducing pixels.
 */
async function encodeToTarget(canvas, region, outputType, targetBytes, target, background, report) {
  if (!isLossy(outputType)) {
    // PNG has no quality dial, so dimensions are the only lever.
    return shrinkToTarget(region, outputType, targetBytes, target, background, report);
  }

  const best = await searchQuality(canvas, outputType, targetBytes, (fraction) =>
    report(0.35 + 0.6 * fraction),
  );

  if (best) return { ...best, width: target.width, height: target.height };

  return shrinkToTarget(region, outputType, targetBytes, target, background, report);
}

/**
 * Step the dimensions down until the budget is reachable.
 *
 * At each size the quality range is searched again rather than reusing the
 * lowest quality from the previous attempt — once there are fewer pixels to
 * encode, there is usually room to put quality back, and a 20 KB result that
 * looks like 20 KB beats a 12 KB one that didn't have to.
 */
async function shrinkToTarget(region, outputType, targetBytes, target, background, report) {
  const lossy = isLossy(outputType);
  let width = target.width;
  let height = target.height;
  let last = null;

  for (let attempt = 0; attempt < MAX_DOWNSCALE_ATTEMPTS; attempt += 1) {
    width = Math.max(16, Math.round(width * 0.75));
    height = Math.max(16, Math.round(height * 0.75));

    // Always redraw from the region, so a crop is preserved across attempts.
    const { canvas } = drawScaled(region.canvas, region.width, region.height, width, height, background);

    if (lossy) {
      const best = await searchQuality(canvas, outputType, targetBytes);
      if (best) return { ...best, width, height };
      // Nothing fit at this size; keep the floor result in case we run out of
      // attempts, so the user still gets the smallest file we managed.
      last = {
        blob: await encodeAs(canvas, outputType, QUALITY_FLOOR),
        width,
        height,
        quality: QUALITY_FLOOR,
      };
    } else {
      const blob = await encodeAs(canvas, outputType, undefined);
      last = { blob, width, height, quality: null };
      if (blob.size <= targetBytes) return last;
    }

    report(0.6 + (0.35 * (attempt + 1)) / MAX_DOWNSCALE_ATTEMPTS);
  }

  // Fell short. The UI reports that honestly rather than pretending otherwise.
  return last;
}
