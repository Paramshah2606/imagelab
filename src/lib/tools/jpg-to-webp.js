const tool = {
  slug: "jpg-to-webp",
  name: "JPG to WebP Converter",
  navLabel: "JPG to WebP",
  status: "live",
  category: "convert",
  featured: true,
  icon: "webp",
  updated: "2026-08-14",

  h1: "Convert JPG to WebP",
  lead: "Same photo, typically 25–35% smaller. Converts in your browser.",
  cardLead: "Same photo, 25–35% smaller.",

  primaryIntent: "conversion",
  primaryKeyword: "jpg to webp",
  secondaryKeywords: ["jpeg to webp", "convert jpg to webp", "jpg to webp converter"],

  title: "JPG to WebP Converter — Free and Private",
  description:
    "Convert JPEG photos to WebP in your browser. Compare the two before downloading. Nothing is uploaded.",

  ui: {
    component: "compressor",
    mode: "convert",
    accept: ["image/jpeg"],
    outputFormats: ["image/webp"],
    defaultOutput: "image/webp",
    defaultQuality: 0.8,
    allowResize: true,
    resultLabel: "WebP",
    downloadSuffix: "webp",
  },

  steps: ["Drop or paste a JPG", "Set the quality", "Download the WebP"],

  formats: { in: ["JPG", "JPEG"], out: ["WebP"] },

  notes: [
    "WebP is supported by every current browser. Use it for anything going on the web; keep a JPG if the file is going into older desktop software.",
    "At matched visual quality WebP usually lands 25–35% below JPEG. Very small or already-heavily-compressed JPGs sometimes don't improve — the tool shows you both sizes so you can tell.",
  ],

  faq: [
    {
      question: "Is WebP better than JPG?",
      answer:
        "For the web, generally yes — smaller files at the same visual quality, plus it supports transparency. JPG still has wider support in older desktop applications.",
    },
    {
      question: "Will I lose quality?",
      answer:
        "The JPG is decoded and re-encoded, so there is one generation of loss. At 80% quality it's very hard to see. Compare the two with the slider before you download.",
    },
    {
      question: "Can every browser open a WebP?",
      answer: "Yes. Chrome, Edge, Firefox and Safari have all supported WebP for years.",
    },
    {
      question: "What if the WebP comes out bigger?",
      answer:
        "It occasionally does with small, already-optimised JPGs. The tool tells you rather than hiding it, so you can lower the quality or keep the original.",
    },
  ],

  relatedTools: ["png-to-webp", "webp-to-jpg", "image-converter"],
};

export default tool;
