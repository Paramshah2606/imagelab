const tool = {
  slug: "image-resizer",
  name: "Image Resizer",
  navLabel: "Resize image",
  status: "live",
  category: "resize",
  featured: true,
  icon: "resize",
  updated: "2026-08-14",

  h1: "Resize an image",
  lead: "Type the dimensions you need, or scale by percentage. Ratio locked unless you unlock it.",
  cardLead: "Exact pixel dimensions or scale by percentage.",

  primaryIntent: "transactional",
  primaryKeyword: "resize image",
  secondaryKeywords: [
    "image resizer",
    "resize image to 1920x1080",
    "change image dimensions",
    "resize photo online",
  ],

  title: "Image Resizer — Change Image Dimensions Online",
  description:
    "Resize images to exact pixel dimensions or by percentage, in your browser. Aspect ratio locked by default. Nothing is uploaded.",

  ui: {
    component: "resizer",
    accept: ["image/jpeg", "image/png", "image/webp"],
    outputFormats: ["auto", "image/jpeg", "image/webp", "image/png"],
    defaultOutput: "auto",
    defaultQuality: 0.85,
    downloadSuffix: "resized",
    presets: [
      { label: "1920 × 1080", width: 1920, height: 1080, note: "Full HD" },
      { label: "1280 × 720", width: 1280, height: 720, note: "HD" },
      { label: "1200 × 630", width: 1200, height: 630, note: "Link preview" },
      { label: "1080 × 1080", width: 1080, height: 1080, note: "Square" },
      { label: "800 × 600", width: 800, height: 600, note: "Small" },
    ],
  },

  steps: ["Drop or paste an image", "Set width and height", "Download"],

  formats: { in: ["JPG", "PNG", "WebP"], out: ["JPG", "PNG", "WebP"] },

  notes: [
    "Resizing saves far more than compression does. File size follows the pixel count, so halving both dimensions cuts the data to roughly a quarter before any compression is applied.",
    "Enlarging can't invent detail that was never captured, so a small image scaled up will look soft. The tool warns you when the numbers go above the original.",
  ],

  faq: [
    {
      question: "Will resizing distort my image?",
      answer:
        "Not while the ratio is locked — set one dimension and the other follows. Unlock it only if you deliberately want to stretch the image.",
    },
    {
      question: "Can I make an image bigger?",
      answer:
        "You can, but it won't add detail. Enlarging spreads the existing pixels over a larger area, which looks soft. We flag it when you go above the original size.",
    },
    {
      question: "What size should a website image be?",
      answer:
        "Match the space it occupies, then double it for high-density screens. An image displayed 600px wide is well served by a 1200px file.",
    },
    {
      question: "Does it keep the file format?",
      answer:
        "By default yes. You can change it with the output format control — WebP will usually give you the smallest result.",
    },
  ],

  relatedTools: ["image-compressor", "image-cropper", "compress-image-to-100kb"],
};

export default tool;
