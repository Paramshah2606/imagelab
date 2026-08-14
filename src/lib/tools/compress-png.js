const tool = {
  slug: "compress-png",
  name: "PNG Compressor",
  navLabel: "Compress PNG",
  status: "live",
  category: "compress",
  featured: true,
  icon: "png",
  updated: "2026-08-14",

  h1: "Reduce PNG file size",
  lead: "PNGs are lossless and stubborn. WebP output keeps transparency and makes them much smaller.",
  cardLead: "Shrink a PNG by resizing or converting, transparency intact.",

  primaryIntent: "format-specific",
  primaryKeyword: "reduce png file size",
  secondaryKeywords: [
    "compress png",
    "png compressor",
    "make png smaller",
    "shrink png file",
  ],

  title: "Reduce PNG File Size — Compress PNG in Your Browser",
  description:
    "Make PNG files smaller by resizing or converting to WebP, with transparency preserved. Compare before you download. Nothing is uploaded.",

  ui: {
    component: "compressor",
    mode: "quality",
    accept: ["image/png"],
    outputFormats: ["image/webp", "image/png"],
    defaultOutput: "image/webp",
    defaultQuality: 0.85,
    allowResize: true,
  },

  steps: ["Drop or paste a PNG", "WebP output, or keep PNG", "Download"],

  formats: { in: ["PNG"], out: ["WebP", "PNG"] },

  notes: [
    "PNG has no quality dial — it's lossless, so re-saving it can't make it much smaller. Resizing and WebP are the two things that actually work.",
    "WebP keeps the transparent background. JPG can't, which is why it isn't offered here.",
  ],

  faq: [
    {
      question: "Will WebP keep my transparent background?",
      answer: "Yes. WebP has a full alpha channel, same as PNG.",
    },
    {
      question: "Why won't PNG output shrink my file?",
      answer:
        "Lossless means nothing gets thrown away. If your PNG was already optimised, we'll tell you rather than return a bigger file.",
    },
    {
      question: "Why is the quality slider greyed out?",
      answer: "You've got PNG selected, which has no quality setting. Switch to WebP to use it.",
    },
    {
      question: "Should I use JPG instead?",
      answer:
        "Only if it's a photo with no transparency. JPG would turn a transparent background into a white box.",
    },
  ],

  relatedTools: ["image-compressor", "compress-image-to-100kb", "compress-jpg"],
};

export default tool;
