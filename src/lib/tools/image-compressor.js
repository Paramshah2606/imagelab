const tool = {
  slug: "image-compressor",
  name: "Image Compressor",
  navLabel: "Compress image",
  status: "live",
  category: "compress",
  featured: true,
  icon: "compress",
  updated: "2026-08-14",

  h1: "Compress an image",
  lead: "Drop a photo in, drag the quality slider, download. Nothing leaves your device.",
  cardLead: "Shrink JPG, PNG or WebP with a live before-and-after.",

  primaryIntent: "transactional",
  primaryKeyword: "image compressor",
  secondaryKeywords: [
    "compress image",
    "reduce image size",
    "image size reducer",
    "make image smaller",
  ],

  title: "Image Compressor — Reduce Image File Size Online",
  description:
    "Compress JPG, PNG and WebP in your browser. See the exact size saving before you download. No uploads, no sign-up.",

  ui: {
    component: "compressor",
    mode: "quality",
    accept: ["image/jpeg", "image/png", "image/webp"],
    outputFormats: ["auto", "image/jpeg", "image/webp", "image/png"],
    defaultOutput: "auto",
    defaultQuality: 0.75,
    allowResize: true,
  },

  steps: ["Drop or paste an image", "Set quality and size", "Download"],

  formats: { in: ["JPG", "PNG", "WebP"], out: ["JPG", "WebP", "PNG"] },

  notes: [
    "75% quality is the sweet spot for photos — most people can't tell the difference. Below 50% you'll start seeing blotches in skies.",
    "Capping the width saves far more than quality does. Halving the width cuts the file to roughly a quarter.",
  ],

  faq: [
    {
      question: "Are my images uploaded?",
      answer:
        "No. Everything runs in your browser. Open your network tab and you'll see no request carrying your file.",
    },
    {
      question: "Why did my file get bigger?",
      answer:
        "It won't. If we can't beat your original, we tell you instead of handing back a larger file.",
    },
    {
      question: "Does this remove EXIF and GPS data?",
      answer:
        "Yes. Re-encoding drops all metadata, including the location your phone attached to the photo.",
    },
    {
      question: "Is there a limit?",
      answer:
        "50 MB per image, because bigger files can crash a phone browser. No limit on how many.",
    },
  ],

  relatedTools: ["compress-image-to-100kb", "compress-jpg", "compress-png"],
};

export default tool;
