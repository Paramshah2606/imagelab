/**
 * Compression worker. Keeps decode/scale/encode off the main thread so the
 * quality slider stays responsive while a large photo is being re-encoded.
 */
import { compressImage } from "./engine";

self.addEventListener("message", async (event) => {
  const { id, file, options } = event.data || {};

  try {
    const result = await compressImage(file, options, (progress) => {
      self.postMessage({ id, type: "progress", progress });
    });
    self.postMessage({ id, type: "done", result });
  } catch (error) {
    self.postMessage({
      id,
      type: "error",
      message: error?.message || "Something went wrong while compressing.",
    });
  }
});
