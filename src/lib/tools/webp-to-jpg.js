const tool = {
  slug: "webp-to-jpg",
  name: "WebP to JPG Converter",
  navLabel: "WebP to JPG",
  status: "live",
  category: "convert",
  featured: true,
  icon: "convert",
  updated: "2026-08-14",

  h1: "Convert WebP to JPG",
  lead: "For the software, printers and forms that still won’t take a WebP.",
  cardLead: "For software that can’t read WebP.",

  primaryIntent: "conversion",
  primaryKeyword: "webp to jpg",
  secondaryKeywords: ["webp to jpeg", "convert webp to jpg", "webp to jpg converter"],

  title: "WebP to JPG Converter — Free, No Upload",
  description:
    "Turn WebP images into standard JPG files in your browser. Works with anything that can't open WebP. Nothing is uploaded.",

  ui: {
    component: "compressor",
    mode: "convert",
    accept: ["image/webp"],
    outputFormats: ["image/jpeg"],
    defaultOutput: "image/jpeg",
    defaultQuality: 0.85,
    allowResize: true,
    resultLabel: "JPG",
    downloadSuffix: "jpg",
  },

  steps: ["Drop or paste a WebP", "Set the quality", "Download the JPG"],

  formats: { in: ["WebP"], out: ["JPG"] },

  notes: [
    "JPG has no transparency. If your WebP has a transparent background it will be flattened onto white, and the tool tells you when that happens.",
    "Expect the JPG to be larger than the WebP at matched quality — that's the trade for compatibility, not a fault.",
  ],

  faq: [
    {
      question: "Why would I convert away from WebP?",
      answer:
        "Some older desktop software, print workflows and upload forms still reject WebP. JPG is accepted essentially everywhere.",
    },
    {
      question: "What happens to a transparent background?",
      answer:
        "It becomes white, because JPG can't store transparency. If you need to keep it, use PNG or stay with WebP.",
    },
    {
      question: "Why is the JPG bigger than the WebP?",
      answer:
        "WebP is a more efficient format, so the same picture costs more as a JPG. You're trading file size for compatibility.",
    },
    {
      question: "Is the quality reduced?",
      answer:
        "There's one re-encode, so a little. At 85% it's hard to see. Use the compare slider to check before downloading.",
    },
  ],

  relatedTools: ["jpg-to-webp", "image-converter", "compress-jpg"],
};

export default tool;
