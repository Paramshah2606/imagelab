/**
 * Client-side entry point for every image operation.
 *
 * Prefers a Web Worker (main thread stays free for the UI) and falls back to
 * in-page processing when workers or OffscreenCanvas aren't available, or when
 * the worker fails to start. Either way nothing leaves the device.
 *
 * This module and everything it pulls in is dynamically imported, so the
 * engine is not part of the initial page bundle.
 */

let workerPromise = null;
let workerUnavailable = false;
let nextJobId = 1;

function canUseWorker() {
  return (
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof createImageBitmap === "function"
  );
}

function getWorker() {
  if (workerPromise) return workerPromise;

  workerPromise = new Promise((resolve, reject) => {
    try {
      const worker = new Worker(new URL("./compress.worker.js", import.meta.url), {
        type: "module",
      });
      worker.addEventListener("error", () => {
        // A failure here means the worker never became usable.
        workerUnavailable = true;
      });
      resolve(worker);
    } catch (error) {
      workerUnavailable = true;
      reject(error);
    }
  });

  return workerPromise;
}

function runInWorker(file, options, onProgress) {
  return getWorker().then(
    (worker) =>
      new Promise((resolve, reject) => {
        const id = nextJobId++;

        const handleMessage = (event) => {
          const data = event.data || {};
          if (data.id !== id) return;

          if (data.type === "progress") {
            onProgress?.(data.progress);
            return;
          }

          cleanup();
          if (data.type === "done") resolve({ ...data.result, engine: "worker" });
          else reject(new Error(data.message));
        };

        const handleError = () => {
          cleanup();
          workerUnavailable = true;
          reject(new Error("worker-failed"));
        };

        const cleanup = () => {
          worker.removeEventListener("message", handleMessage);
          worker.removeEventListener("error", handleError);
        };

        worker.addEventListener("message", handleMessage);
        worker.addEventListener("error", handleError);
        worker.postMessage({ id, file, options });
      }),
  );
}

async function runOnMainThread(file, options, onProgress) {
  const { processImage } = await import("./engine");
  const result = await processImage(file, options, onProgress);
  return { ...result, engine: "main" };
}

/**
 * Run an image job. Resolves with the engine result plus which path ran it.
 * Falls back to the main thread transparently if the worker can't be used.
 */
export async function processFile(file, options, onProgress) {
  if (!workerUnavailable && canUseWorker()) {
    try {
      return await runInWorker(file, options, onProgress);
    } catch (error) {
      // Only a worker-infrastructure failure is worth retrying in-page.
      // A genuine encoding error would fail identically on the main thread.
      if (error?.message !== "worker-failed") throw error;
      workerPromise = null;
    }
  }
  return runOnMainThread(file, options, onProgress);
}

/** Read dimensions for the "original" panel without doing any encoding. */
export async function readImageInfo(file) {
  const engine = await import("./engine");
  return engine.readImageInfo(file);
}

/** Warm the engine while the user is still choosing a file. */
export function preloadEngine() {
  import("./engine");
}
