const tool = {
  slug: "compress-image-to-100kb",
  name: "Compress to a Target Size",
  navLabel: "Compress to a size",
  status: "live",
  category: "compress",
  featured: true,
  icon: "target",
  updated: "2026-08-14",

  h1: "Compress an image to 100 KB",
  lead: "Type the size limit you need to hit. We find the best quality that fits under it.",
  cardLead: "Hit an exact size limit — 20 KB, 100 KB, whatever the form wants.",

  primaryIntent: "specific-task",
  primaryKeyword: "compress image to 100kb",
  secondaryKeywords: [
    "compress image to 50kb",
    "compress image to 20kb",
    "compress image to 200kb",
    "compress jpeg to specific size",
  ],

  title: "Compress Image to 100 KB — Hit an Exact Size Limit",
  description:
    "Set a target size — 20 KB, 50 KB, 100 KB, 1 MB — and get the best-looking image that fits under it. Runs in your browser, nothing uploaded.",

  ui: {
    component: "compressor",
    mode: "target",
    accept: ["image/jpeg", "image/png", "image/webp"],
    outputFormats: ["image/jpeg", "image/webp"],
    defaultOutput: "image/jpeg",
    defaultTargetBytes: 100000,
    presetTargets: [20000, 50000, 100000, 200000, 500000, 1000000],
    allowResize: true,
  },

  steps: ["Drop or paste an image", "Pick your size limit", "Download"],

  formats: { in: ["JPG", "PNG", "WebP"], out: ["JPG", "WebP"] },

  notes: [
    "You get the largest file that still fits your limit, which means the best quality you can have within it.",
    "If the limit is too tight for the image, we shrink the dimensions and say so. KB here means 1000 bytes, the same as your file manager.",
  ],

  faq: [
    {
      question: "Will it be exactly 100 KB?",
      answer:
        "At or just under — that's what upload limits need. Exact byte counts aren't possible with a lossy encoder.",
    },
    {
      question: "What if my target is too small?",
      answer:
        "We reduce the dimensions and try again. If it still won't fit, you'll be told plainly rather than handed something unusable.",
    },
    {
      question: "Can I use a size other than 100 KB?",
      answer: "Yes, type any size you need. The presets are just shortcuts.",
    },
    {
      question: "Why no PNG output?",
      answer:
        "PNG has no quality dial for the search to adjust. Hitting a size target needs a lossy format.",
    },
  ],

  relatedTools: ["image-compressor", "compress-jpg", "compress-png"],
};

export default tool;
