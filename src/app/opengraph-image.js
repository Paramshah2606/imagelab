import { ImageResponse } from "next/og";
import { OgCard, OG_SIZE } from "@/lib/seo/og-template";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgCard
      title="Image tools that never see your files."
      subtitle="Compress, resize and convert — free, and entirely on your device."
    />,
    size,
  );
}
