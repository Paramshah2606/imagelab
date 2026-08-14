/**
 * Tools that are designed but not yet built.
 *
 * These deliberately have no page. Shipping a URL before the tool behind it
 * works would be exactly the kind of thin page the site is meant to avoid —
 * they're listed on the site so visitors know what's coming, and they're
 * excluded from routing and the sitemap until `status` becomes "live".
 *
 * To launch one: move it into its own file with the full configuration used by
 * the live tools, flip the status, and the route, sitemap entry, structured
 * data and internal links all appear on their own.
 */

const planned = [
  {
    slug: "image-resizer",
    icon: "resize",
    name: "Image Resizer",
    navLabel: "Image Resizer",
    status: "planned",
    category: "resize",
    lead: "Exact pixel dimensions or scale by percentage.",
  },
  {
    slug: "jpg-to-webp",
    icon: "webp",
    name: "JPG to WebP Converter",
    navLabel: "JPG to WebP",
    status: "planned",
    category: "convert",
    lead: "Same photo, 25–35% smaller.",
  },
  {
    slug: "png-to-webp",
    icon: "webp",
    name: "PNG to WebP Converter",
    navLabel: "PNG to WebP",
    status: "planned",
    category: "convert",
    lead: "Smaller PNGs, transparency intact.",
  },
  {
    slug: "webp-to-jpg",
    icon: "convert",
    name: "WebP to JPG Converter",
    navLabel: "WebP to JPG",
    status: "planned",
    category: "convert",
    lead: "For software that can't read WebP.",
  },
  {
    slug: "image-converter",
    icon: "convert",
    name: "Image Converter",
    navLabel: "Image Converter",
    status: "planned",
    category: "convert",
    lead: "JPG, PNG and WebP, any direction.",
  },
  {
    slug: "image-cropper",
    icon: "crop",
    name: "Image Cropper",
    navLabel: "Image Cropper",
    status: "planned",
    category: "edit",
    lead: "Free selection or a fixed ratio.",
  },
  {
    slug: "image-to-pdf",
    icon: "pdf",
    name: "Image to PDF",
    navLabel: "Image to PDF",
    status: "planned",
    category: "convert",
    lead: "Combine images into one PDF.",
  },
];

export default planned;
