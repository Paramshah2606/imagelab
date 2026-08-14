"use client";

import dynamic from "next/dynamic";

/**
 * Mounts a tool's interactive UI.
 *
 * Tool components are loaded with ssr: false so none of their JavaScript is in
 * the initial payload or the server-rendered HTML — the page's text content
 * paints first and the tool hydrates alongside it. The placeholder below is
 * sized to match the real upload zone so nothing shifts when it arrives.
 *
 * Registering a new tool UI is one entry in this map.
 */

function Placeholder() {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line-strong bg-sunken px-6 py-14 text-center sm:py-20"
      aria-hidden="true"
    >
      <div className="size-10 rounded-full bg-line" />
      <div className="mt-4 h-6 w-44 rounded bg-line" />
      <div className="mt-2.5 h-4 w-32 rounded bg-line/70" />
      <div className="mt-6 h-4 w-64 max-w-full rounded bg-line/50" />
    </div>
  );
}

const TOOL_UIS = {
  compressor: dynamic(() => import("@/components/compressor/CompressorTool"), {
    ssr: false,
    loading: Placeholder,
  }),
  resizer: dynamic(() => import("@/components/resizer/ResizerTool"), {
    ssr: false,
    loading: Placeholder,
  }),
  cropper: dynamic(() => import("@/components/cropper/CropperTool"), {
    ssr: false,
    loading: Placeholder,
  }),
  pdf: dynamic(() => import("@/components/pdf/PdfTool"), {
    ssr: false,
    loading: Placeholder,
  }),
};

export default function ToolMount({ ui, toolSlug }) {
  const Component = TOOL_UIS[ui.component];

  if (!Component) {
    return (
      <div className="rounded-2xl border border-line bg-sunken p-8 text-center text-sm text-muted">
        This tool isn’t available yet.
      </div>
    );
  }

  return <Component config={ui} toolSlug={toolSlug} />;
}
