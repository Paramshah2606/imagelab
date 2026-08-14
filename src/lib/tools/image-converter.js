const tool = {
  slug: "image-converter",
  name: "Image Converter",
  navLabel: "Convert image",
  status: "live",
  category: "convert",
  featured: true,
  icon: "convert",
  updated: "2026-08-14",

  h1: "Convert an image",
  lead: "Between JPG, PNG and WebP, in any direction. One tool for all of them.",
  cardLead: "JPG, PNG and WebP, any direction.",

  primaryIntent: "transactional",
  primaryKeyword: "image converter",
  secondaryKeywords: [
    "convert image format",
    "png to jpg",
    "jpg to png",
    "image format converter",
  ],

  title: "Image Converter — JPG, PNG and WebP",
  description:
    "Convert between JPG, PNG and WebP in your browser. Pick the output format, compare, download. Nothing is uploaded.",

  ui: {
    component: "compressor",
    mode: "convert",
    accept: ["image/jpeg", "image/png", "image/webp"],
    outputFormats: ["image/jpeg", "image/png", "image/webp"],
    defaultOutput: "image/webp",
    defaultQuality: 0.85,
    allowResize: true,
    resultLabel: "Converted",
    downloadSuffix: "converted",
  },

  steps: ["Drop or paste an image", "Pick the output format", "Download"],

  formats: { in: ["JPG", "PNG", "WebP"], out: ["JPG", "PNG", "WebP"] },

  notes: [
    "Only JPG loses transparency — it has no alpha channel, so a transparent background is flattened onto white. PNG and WebP both keep it.",
    "PNG output is lossless, so the quality slider is disabled for it. Converting a photo to PNG will usually make the file much larger.",
  ],

  faq: [
    {
      question: "Which format should I pick?",
      answer:
        "WebP for anything on the web. JPG for maximum compatibility with older software. PNG when you need lossless quality or transparency in a format everything reads.",
    },
    {
      question: "Can I convert PNG to JPG?",
      answer:
        "Yes — choose JPG as the output. Any transparency will be flattened onto white, and you'll be told when that happens.",
    },
    {
      question: "Why is the quality slider greyed out?",
      answer: "You've selected PNG, which is lossless and has no quality setting. Pick JPG or WebP to use it.",
    },
    {
      question: "Does converting reduce quality?",
      answer:
        "Converting to a lossy format (JPG or WebP) re-encodes the image once. Converting to PNG is lossless. Either way, compare the two with the slider before downloading.",
    },
  ],

  relatedTools: ["jpg-to-webp", "webp-to-jpg", "png-to-webp"],
};

export default tool;
