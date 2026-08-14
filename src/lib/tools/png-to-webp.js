const tool = {
  slug: "png-to-webp",
  name: "PNG to WebP Converter",
  navLabel: "PNG to WebP",
  status: "live",
  category: "convert",
  featured: true,
  icon: "webp",
  updated: "2026-08-14",

  h1: "Convert PNG to WebP",
  lead: "Much smaller files, with the transparent background kept intact.",
  cardLead: "Smaller PNGs, transparency intact.",

  primaryIntent: "conversion",
  primaryKeyword: "png to webp",
  secondaryKeywords: ["convert png to webp", "png to webp converter", "png to webp transparent"],

  title: "PNG to WebP Converter — Keeps Transparency",
  description:
    "Convert PNG to WebP in your browser with transparency preserved. Compare both versions before downloading. Nothing is uploaded.",

  ui: {
    component: "compressor",
    mode: "convert",
    accept: ["image/png"],
    outputFormats: ["image/webp"],
    defaultOutput: "image/webp",
    defaultQuality: 0.85,
    allowResize: true,
    resultLabel: "WebP",
    downloadSuffix: "webp",
  },

  steps: ["Drop or paste a PNG", "Set the quality", "Download the WebP"],

  formats: { in: ["PNG"], out: ["WebP"] },

  notes: [
    "WebP has a full alpha channel, so transparent backgrounds survive the conversion exactly. That's the main reason to pick it over JPG.",
    "The saving is largest on photographic PNGs, where lossless compression has little to work with. Flat graphics and screenshots improve less, but still improve.",
  ],

  faq: [
    {
      question: "Does the transparent background survive?",
      answer: "Yes. WebP supports alpha exactly as PNG does, so transparency is preserved.",
    },
    {
      question: "How much smaller will it be?",
      answer:
        "Photographic PNGs often drop by 80% or more. Flat graphics and screenshots see smaller but still worthwhile gains.",
    },
    {
      question: "Is it lossless?",
      answer:
        "This uses lossy WebP, which is where the large savings come from. The quality slider controls it, and the compare slider lets you check the result before downloading.",
    },
    {
      question: "Should I use WebP for logos?",
      answer:
        "It works well. If the logo is a simple vector shape, SVG is better still — it has no resolution to compress at all.",
    },
  ],

  relatedTools: ["jpg-to-webp", "compress-png", "image-converter"],
};

export default tool;
